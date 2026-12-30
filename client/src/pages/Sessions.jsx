import { useCallback, useEffect, useState } from "react";

import {
    getMySessions,
    acceptSession,
    rejectSession,
    completeSession
} from "../services/sessionService";
import ReviewForm from "../components/ReviewForm";
import { useAuth } from "../context/AuthContext";
import { useLocation } from "react-router-dom";
import { createSession } from "../services/sessionService";

const Sessions = () => {
    const { user } = useAuth();
    const location = useLocation();
    const selectedMentor = location.state?.mentor;
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [booking, setBooking] = useState({
        mentor: selectedMentor?._id || "",
        skill: "",
        sessionDate: "",
        duration: 60
    });
    const [bookingLoading, setBookingLoading] = useState(false);

    const fetchSessions = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getMySessions();
            setSessions(data.sessions || []);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to load sessions"
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        queueMicrotask(fetchSessions);
    }, [fetchSessions]);

    const handleAction = async (action, id) => {
        try {
            setMessage("");
            setError("");
            await action(id);
            setMessage("Session updated successfully");
            await fetchSessions();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to update session"
            );
        }
    };

    const handleBookingChange = (event) => {
        const { name, value } = event.target;
        setBooking((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleCreateSession = async (event) => {
        event.preventDefault();
        if (!booking.mentor) {
            setError("Select a mentor from Find People first");
            return;
        }

        try {
            setBookingLoading(true);
            setError("");
            setMessage("");

            await createSession({
                mentor: booking.mentor,
                learner: user._id,
                skill: booking.skill,
                sessionDate: booking.sessionDate,
                duration: Number(booking.duration)
            });

            setMessage("Session request created successfully");
            setBooking((previous) => ({
                ...previous,
                skill: "",
                sessionDate: ""
            }));
            await fetchSessions();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to create session"
            );
        } finally {
            setBookingLoading(false);
        }
    };

    if (loading) {
        return <p>Loading sessions...</p>;
    }

    return (
        <div className="sessions-container">
            <h2>My Sessions</h2>

            {error && <p className="error">{error}</p>}
            {message && <p className="success">{message}</p>}

            {selectedMentor && (
                <form
                    className="booking-form"
                    onSubmit={handleCreateSession}
                >
                    <h3>Book {selectedMentor.name}</h3>
                    <input
                        name="skill"
                        value={booking.skill}
                        onChange={handleBookingChange}
                        placeholder="Skill to learn"
                        required
                    />
                    <input
                        name="sessionDate"
                        type="datetime-local"
                        value={booking.sessionDate}
                        onChange={handleBookingChange}
                        required
                    />
                    <input
                        name="duration"
                        type="number"
                        min="15"
                        max="240"
                        value={booking.duration}
                        onChange={handleBookingChange}
                        required
                    />
                    <button
                        type="submit"
                        disabled={bookingLoading}
                    >
                        {bookingLoading
                            ? "Creating..."
                            : "Request Session"}
                    </button>
                </form>
            )}

            {sessions.length === 0 ? (
                <p>No sessions found.</p>
            ) : (
                sessions.map((session) => {
                    const currentUserId = user?._id;
                    const isMentor =
                        session.mentor?._id === currentUserId;
                    const isLearner =
                        session.learner?._id === currentUserId;

                    return (
                        <div
                            className="session-card"
                            key={session._id}
                        >
                            <h3>{session.skill}</h3>
                            <p>
                                Mentor: {session.mentor?.name}
                            </p>
                            <p>
                                Learner: {session.learner?.name}
                            </p>
                            <p>
                                Date:{" "}
                                {new Date(
                                    session.sessionDate
                                ).toLocaleString()}
                            </p>
                            <p>
                                Duration: {session.duration} minutes
                            </p>
                            <p>Status: {session.status}</p>

                            {session.status === "pending" &&
                                isMentor && (
                                    <>
                                        <button
                                            onClick={() =>
                                                handleAction(
                                                    acceptSession,
                                                    session._id
                                                )
                                            }
                                        >
                                            Accept
                                        </button>
                                        <button
                                            onClick={() =>
                                                handleAction(
                                                    rejectSession,
                                                    session._id
                                                )
                                            }
                                        >
                                            Reject
                                        </button>
                                    </>
                                )}

                            {(session.status === "accepted" ||
                                session.status === "scheduled") &&
                                (isMentor || isLearner) && (
                                    <button
                                        onClick={() =>
                                            handleAction(
                                                completeSession,
                                                session._id
                                            )
                                        }
                                    >
                                        Mark Completed
                                    </button>
                                )}

                            {session.status === "completed" && (
                                <ReviewForm
                                    sessionId={session._id}
                                    onSuccess={fetchSessions}
                                />
                            )}
                        </div>
                    );
                })
            )}
        </div>
    );
};

export default Sessions;
