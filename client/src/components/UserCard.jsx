const userCard = ({
    user,
    onConnect,
    connecting
}) => {
    return(
        <div className="user-card">

            <h3>{user.name}</h3>

            <p>{user.emal}</p>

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

            <button
                onClick={() => onConnect(user._id)}
                disabled={connecting}
            >
                {connecting
                    ? "Sending..."
                    : "Send Connection"}
            </button>

        
        </div>
    )
}

export default userCard;