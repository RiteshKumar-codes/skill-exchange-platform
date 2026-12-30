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
        <div className="page-container sessions-container">
            <div className="page-heading">
                <div>
                    <span className="eyebrow">Learning plan</span>
                    <h1>My Sessions</h1>
                    <p>Manage requests, upcoming exchanges, and completed sessions.</p>
                </div>
            </div>

            {error && <p className="alert error">{error}</p>}
            {message && <p className="alert success">{message}</p>}

            {selectedMentor && (
                <form
                    className="booking-form"
                    onSubmit={handleCreateSession}
                >
                    <div className="booking-heading">
                        <div>
                            <span className="eyebrow">New request</span>
                            <h3>Book a session with {selectedMentor.name}</h3>
                        </div>
                    </div>
                    <div className="booking-grid">
                        <div className="form-field">
                            <label htmlFor="skill">Skill</label>
                            <input
                                id="skill"
                                name="skill"
                                value={booking.skill}
                                onChange={handleBookingChange}
                                placeholder="e.g. React"
                                required
                            />
                        </div>
                        <div className="form-field">
                            <label htmlFor="sessionDate">Date and time</label>
                            <input
                                id="sessionDate"
                                name="sessionDate"
                                type="datetime-local"
                                value={booking.sessionDate}
                                onChange={handleBookingChange}
                                required
                            />
                        </div>
                        <div className="form-field">
                            <label htmlFor="duration">Duration (minutes)</label>
                            <input
                                id="duration"
                                name="duration"
                                type="number"
                                min="15"
                                max="240"
                                value={booking.duration}
                                onChange={handleBookingChange}
                                required
                            />
                        </div>
                    </div>
                    <button
                        className="button button-primary"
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
                            <div className="session-card-header">
                                <div>
                                    <span className="session-label">Skill exchange</span>
                                    <h3>{session.skill}</h3>
                                </div>
                                <span className={`status-pill status-${session.status}`}>
                                    {session.status}
                                </span>
                            </div>
                            <div className="session-details">
                                <div>
                                    <span>Mentor</span>
                                    <strong>{session.mentor?.name}</strong>
                                </div>
                                <div>
                                    <span>Learner</span>
                                    <strong>{session.learner?.name}</strong>
                                </div>
                                <div>
                                    <span>Date</span>
                                    <strong>
                                        {new Date(
                                            session.sessionDate
                                        ).toLocaleString([], {
                                            dateStyle: "medium",
                                            timeStyle: "short"
                                        })}
                                    </strong>
                                </div>
                                <div>
                                    <span>Duration</span>
                                    <strong>{session.duration} minutes</strong>
                                </div>
                            </div>

                            {session.status === "pending" &&
                                isMentor && (
                                    <>
                                        <button
                                            className="button button-primary"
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
                                            className="button button-danger"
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
                                        className="button button-primary"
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
