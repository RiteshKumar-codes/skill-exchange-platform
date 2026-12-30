const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
    {
        session: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Session",
            required: true
        },
        reviewer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        reviewee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        rating: {
            type: Number,
            required: true,
            default: 0,
            min: 1,
            max: 5
        },
        totalReviews: {
            type: Number,
            default: 0
        },
        comment: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

reviewSchema.index(
    { session: 1, reviewer: 1 },
    { unique: true }
);

module.exports = mongoose.model("Review",reviewSchema);