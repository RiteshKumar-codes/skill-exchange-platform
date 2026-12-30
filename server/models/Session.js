const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema(
    {
        mentor:{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        learner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        skill: {
            type: String,
            required: true,
            trim: true
        },
        sessionDate:{
            type:Date,
            required: true
        },
        duration: {
            type: Number,
            default: 60,
            min: 15,
            max: 240
        },
        status: {
            type: String,
            enum:[
                "pending",
                "accepted",
                "rejected",
                "scheduled",
                "completed",
                "cancelled"
            ],
            default:"pending"
        }
    },
    {
        timestamps:true
    }
);

module.exports = mongoose.model("Session",sessionSchema);