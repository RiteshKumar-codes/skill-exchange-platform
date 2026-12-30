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

            <h3>{user.name}</h3>

            <p>{user.email}</p>


            {user.city && (
                <p>{user.city}</p>
            )}


            {user.bio && (
                <p>
                    {user.bio}
                </p>
            )}


            {user.skillsOffered?.length > 0 && (

                <div>

                    <strong>
                        Skills Offered:
                    </strong>

                    <p>
                        {user.skillsOffered.join(", ")}
                    </p>

                </div>

            )}


            {user.skillsWanted?.length > 0 && (

                <div>

                    <strong>
                        Wants to Learn:
                    </strong>

                    <p>
                        {user.skillsWanted.join(", ")}
                    </p>

                </div>

            )}


            {/* Connection Button */}

            <button
                onClick={() => onConnect(user._id)}
                disabled={connecting}
            >

                {connecting
                    ? "Sending..."
                    : "Send Connection"
                }

            </button>


            {/* Chat Button */}

            <button
                onClick={handleChat}
            >
                Chat
            </button>

            {onBookSession && (
                <button
                    onClick={() =>
                        onBookSession(user)
                    }
                >
                    Book Session
                </button>
            )}


        </div>
    );
};


export default UserCard;