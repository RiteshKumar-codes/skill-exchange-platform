import { useState } from "react";

import { createReview } from "../services/reviewService";

const ReviewForm = ({ sessionId, onSuccess }) => {
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            setLoading(true);
            setError("");
            setMessage("");

            await createReview({
                sessionId,
                rating: Number(rating),
                comment
            });

            setMessage("Review submitted!");

            if (onSuccess) {
                onSuccess();
            }
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to submit review"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <form
            className="review-form"
            onSubmit={handleSubmit}
        >
            <h3>Submit Your Review</h3>

            <label htmlFor={`rating-${sessionId}`}>
                Rating
            </label>

            <select
                id={`rating-${sessionId}`}
                value={rating}
                onChange={(event) =>
                    setRating(event.target.value)
                }
            >
                <option value="5">5 - Excellent</option>
                <option value="4">4 - Very Good</option>
                <option value="3">3 - Good</option>
                <option value="2">2 - Fair</option>
                <option value="1">1 - Poor</option>
            </select>

            <label htmlFor={`comment-${sessionId}`}>
                Comment
            </label>

            <textarea
                id={`comment-${sessionId}`}
                value={comment}
                onChange={(event) =>
                    setComment(event.target.value)
                }
                maxLength={1000}
                placeholder="Share your experience..."
            />

            {error && <p className="error">{error}</p>}
            {message && <p className="success">{message}</p>}

            <button
                className="button button-primary"
                type="submit"
                disabled={loading}
            >
                {loading
                    ? "Submitting..."
                    : "Submit Review"}
            </button>
        </form>
    );
};

export default ReviewForm;
