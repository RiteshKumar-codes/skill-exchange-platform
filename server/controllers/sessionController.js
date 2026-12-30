const Session = require("../models/Session");
const User = require("../models/User");
const Notification = require("../models/Notification");
const { connectedUsers } = require("../socket/socket");
const { sendEmail } = require("../services/emailService");
const {
    sessionScheduledEmail
} = require("../services/emailTemplates");


// ==============================
// CREATE SESSION
// ==============================

const createSession = async (req, res) => {
    try {
        const mentor = req.body.mentor || req.body.receiverId || req.body.requester;
        const learner = req.body.learner || req.user._id;
        const skill = req.body.skill;
        const sessionDate = req.body.sessionDate || req.body.scheduledAt;

        if (!mentor || !learner || !skill || !sessionDate) {
            return res.status(400).json({
                message: "All required fields must be provided"
            });
        }

        if (typeof skill !== "string" || skill.trim().length === 0) {
            return res.status(400).json({
                message: "Skill must be a non-empty string"
            });
        }

        if (mentor.toString() === learner.toString()) {
            return res.status(400).json({
                message: "You cannot book a session with yourself"
            });
        }

        const currentUserId = req.user._id.toString();
        if (
            mentor.toString() !== currentUserId &&
            learner.toString() !== currentUserId
        ) {
            return res.status(403).json({
                message: "Not authorized"
            });
        }

        const [mentorUser, learnerUser] = await Promise.all([
            User.findById(mentor),
            User.findById(learner)
        ]);

        if (!mentorUser || !learnerUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const date = new Date(sessionDate);

        if (Number.isNaN(date.getTime()) || date <= new Date()) {
            return res.status(400).json({
                message: "Please select a future date"
            });
        }

        const duration = req.body.duration === undefined
            ? 60
            : Number(req.body.duration);

        if (!Number.isInteger(duration) || duration < 15 || duration > 240) {
            return res.status(400).json({
                message: "Duration must be between 15 and 240 minutes"
            });
        }

        const session = await Session.create({
            mentor,
            learner,
            skill: skill.trim(),
            sessionDate: date,
            duration,
            status: "pending"
        });

        await Notification.create({
            recipient: learner,
            message: `${req.user.name} requested a session for ${skill.trim()}`,
            type: "session"
        });

        const io = req.app.get("io");

        const socketId = connectedUsers.get(
            learner.toString()
        );

        if (socketId) {
            io.to(socketId).emit(
                "newNotification",
                {
                    message: "Session scheduled",
                    type: "session"
                }
            );
        }

        // Send session scheduled email
        sendEmail({
            to: learnerUser.email,

            subject: "Learning Session Scheduled",

            html: sessionScheduledEmail(
                session.skill,
                mentorUser.name,
                session.sessionDate,
                session.status || "scheduled"
            )
        }).catch((error) => {
            console.error(
                "Session email failed:",
                error.message
            );
        });

        return res.status(201).json({
            message: "Session request created successfully",
            session
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// ==============================
// GET SESSIONS
// ==============================

const getSessions = async (req, res) => {
    try {
        const sessions = await Session.find({
            $or: [
                { mentor: req.user._id },
                { learner: req.user._id }
            ]
        })
            .populate("mentor", "name email")
            .populate("learner", "name email")
            .sort({ sessionDate: -1 });

        res.status(200).json({
            count: sessions.length,
            sessions
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const acceptSession = async (req, res) => {
    try {
        const session = await Session.findById(req.params.id);

        if (!session) {
            return res.status(404).json({
                message: "Session not found"
            });
        }

        if (session.mentor.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "Not authorized"
            });
        }

        if (session.status !== "pending") {
            return res.status(400).json({
                message: "Session is no longer pending"
            });
        }

        session.status = "accepted";
        await session.save();

        await Notification.create({
            recipient: session.learner,
            message: `${req.user.name} accepted your session request`,
            type: "session"
        });

        return res.status(200).json({
            message: "Session accepted",
            session
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

const rejectSession = async (req, res) => {
    try {
        const session = await Session.findById(req.params.id);

        if (!session) {
            return res.status(404).json({
                message: "Session not found"
            });
        }

        if (session.mentor.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "Not authorized"
            });
        }

        if (session.status !== "pending") {
            return res.status(400).json({
                message: "Session is no longer pending"
            });
        }

        session.status = "rejected";
        await session.save();

        await Notification.create({
            recipient: session.learner,
            message: `${req.user.name} rejected your session request`,
            type: "session"
        });

        return res.status(200).json({
            message: "Session rejected",
            session
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


// ==============================
// COMPLETE SESSION
// ==============================

const completeSession = async (req, res) => {
    try {
        const session = await Session.findById(
            req.params.id
        );

        if (!session) {
            return res.status(404).json({
                message: "Session not found"
            });
        }

        const currentUser = req.user._id.toString();
        const isParticipant =
            session.mentor.toString() === currentUser ||
            session.learner.toString() === currentUser;

        if (!isParticipant) {
            return res.status(403).json({
                message: "Not authorized"
            });
        }

        if (session.status !== "accepted" && session.status !== "scheduled") {
            return res.status(400).json({
                message: "Only accepted sessions can be completed"
            });
        }

        session.status = "completed";

        await session.save();

        res.status(200).json({
            message: "Session completed"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// ==============================
// EXPORT
// ==============================

module.exports = {
    createSession,
    getSessions,
    getMySessions: getSessions,
    acceptSession,
    rejectSession,
    completeSession
};
