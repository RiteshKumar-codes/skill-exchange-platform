const Review = require("../models/Review");
const User = require("../models/User");
const Session = require("../models/Session");
const Notification = require("../models/Notification");
const { connectedUsers } = require("../socket/socket");

const createReview = async (req, res) => {
    try {
        const {
            reviewee,
            rating,
            comment,
            sessionId
        } = req.body;

        if (!sessionId) {
            return res.status(400).json({
                message: "Session ID is required"
            });
        }

        const numericRating = Number(rating);

        if (
            !Number.isInteger(numericRating) ||
            numericRating < 1 ||
            numericRating > 5
        ) {
            return res.status(400).json({
                message: "Rating must be an integer from 1 to 5"
            });
        }

        if (
            comment !== undefined &&
            (
                typeof comment !== "string" ||
                comment.length > 1000
            )
        ) {
            return res.status(400).json({
                message: "Comment must be a string of at most 1000 characters"
            });
        }

        const session = await Session.findById(sessionId);

        if (!session) {
            return res.status(404).json({
                message: "Session not found"
            });
        }

        if (session.status !== "completed") {
            return res.status(400).json({
                message: "You can only review completed sessions"
            });
        }

        const reviewerId = req.user._id.toString();
        const isMentor = session.mentor.toString() === reviewerId;
        const isLearner = session.learner.toString() === reviewerId;

        if (!isMentor && !isLearner) {
            return res.status(403).json({
                message: "You are not part of this session"
            });
        }

        const revieweeId = isMentor
            ? session.learner
            : session.mentor;

        if (reviewee && reviewee.toString() !== revieweeId.toString()) {
            return res.status(400).json({
                message: "Reviewee does not match this session"
            });
        }

        const existingReview = await Review.findOne({
            session: sessionId,
            reviewer: req.user._id
        });

        if (existingReview) {
            return res.status(400).json({
                message: "You have already reviewed this session"
            });
        }

        const review = await Review.create({
            session: sessionId,
            reviewer: req.user._id,
            reviewee: revieweeId,
            rating: numericRating,
            comment: comment || ""
        });

        const io = req.app.get("io");

        const socketId = connectedUsers.get(revieweeId.toString());

        if(socketId){

            io.to(socketId).emit(

                "newNotification",
                {
                    message: "You received a new review",
                    type: "review"
                }
            );
        }

        await Notification.create({
            recipient: revieweeId,
            message: `${req.user.name} reviewed your session`,
            type: "review"
        });

        // updating average rating
        const reviews = await Review.find({ reviewee: revieweeId });

        const avgRating = reviews.reduce((sum, review) =>
            sum + review.rating,
            0
        ) / reviews.length;

        await User.findByIdAndUpdate(
            revieweeId,
            {
                rating: avgRating,
                totalReviews:reviews.length
            }
        );

        return res.status(201).json({
            message:"Review submitted successfully",
            review
        });
    } catch(error){
        if (error.code === 11000) {
            return res.status(409).json({
                message: "You have already reviewed this session"
            });
        }
        return res.status(500).json({
            message: error.message
        });
    }
};

const getUserReviews = async(req,res) => {
    try{
        const reviews = await Review.find({
            reviewee: req.params.userId || req.params.id
        })
        .populate(
            "reviewer",
            "name email"
        );

        res.status(200).json({
            count: reviews.length,
            reviews
        });
    } catch(error){
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    createReview,
    getUserReviews
};