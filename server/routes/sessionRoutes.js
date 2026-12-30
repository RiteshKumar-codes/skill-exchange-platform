const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    createSession,
    getSessions,
    getMySessions,
    acceptSession,
    rejectSession,
    completeSession
} = require("../controllers/sessionController");

router.post("/", protect, createSession);
router.post("/create", protect, createSession);
router.get("/",protect,getSessions);
router.get("/my-sessions", protect, getMySessions);
router.put("/:id/accept", protect, acceptSession);
router.put("/:id/reject", protect, rejectSession);
router.put("/:id/complete", protect, completeSession);
router.put("/complete/:id",protect,completeSession);

module.exports = router;