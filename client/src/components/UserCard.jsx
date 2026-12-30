import { useNavigate } from "react-router-dom";

const UserCard = ({
    user,
    onConnect,
    connecting,
    onBookSession
}) => {

    const navigate = useNavigate();


    // Open chat with selected user
    const handleChat = () => {

        navigate("/chat", {
            state: {
                user
            }
        });

    };


    return (
        <div className="user-card">
            <div className="user-card-header">
                <div className="user-avatar">
                    {user.name
                        ?.split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase() || "ME"}
                </div>
                <div className="user-heading">
                    <h3>{user.name}</h3>
                    {user.city && <p>{user.city}</p>}
                </div>
            </div>

            {user.bio && <p className="user-bio">{user.bio}</p>}

            {user.skillsOffered?.length > 0 && (
                <div className="skill-section">
                    <strong>Offers</strong>
                    <div className="tag-list">
                        {user.skillsOffered.slice(0, 4).map((skill) => (
                            <span className="skill-tag" key={skill}>{skill}</span>
                        ))}
                    </div>
                </div>
            )}

            {user.skillsWanted?.length > 0 && (
                <div className="skill-section">
                    <strong>Wants to learn</strong>
                    <div className="tag-list">
                        {user.skillsWanted.slice(0, 4).map((skill) => (
                            <span className="skill-tag muted" key={skill}>{skill}</span>
                        ))}
                    </div>
                </div>
            )}

            <div className="user-card-actions">
                <button
                    className="button button-primary"
                    onClick={() => onConnect(user._id)}
                    disabled={connecting}
                >
                    {connecting ? "Sending..." : "Connect"}
                </button>
                <button
                    className="button button-secondary"
                    onClick={handleChat}
                >
                    Chat
                </button>
                {onBookSession && (
                    <button
                        className="button button-secondary"
                        onClick={() => onBookSession(user)}
                    >
                        Book session
                    </button>
                )}
            </div>
        </div>
    );
};


export default UserCard;