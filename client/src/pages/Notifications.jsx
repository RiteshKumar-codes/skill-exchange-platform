import { useEffect, useState } from "react";

import { getNotifications, markNotificationAsRead } from "../services/notificationService";

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchNotifications = async () => {
            try{
                setLoading(true);
                setError("");

                const data = await getNotifications();

                setNotifications(data.notifications || data);

            } catch(error){
                setError(
                    error.response?.data?.message ||
                    "Failed to load notification"
                );
            } finally{
                setLoading(false);
            }
        };

        fetchNotifications()
    }, []);

    const handleRead = async (
        notificationId
    ) => {

        try {

            await markNotificationAsRead(
                notificationId
            );

            setNotifications(
                (previousNotifications) =>
                    previousNotifications.map(
                        (notification) =>
                            notification._id ===
                            notificationId
                                ? {
                                    ...notification,
                                    isRead: true
                                }
                                : notification
                    )
            );

        } catch (error) {

            console.error(
                "Notification update failed:",
                error
            );

        }

    };

    if (loading) {
        return <p>Loading notifications...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }

    return (
        <div className="notifications-container">

            <h2>Notifications</h2>

            {notifications.length === 0 ? (
                <p>
                    No notifications yet.
                </p>
            ) : (

                notifications.map(
                    (notification) => (

                        <div
                            key={notification._id}
                            className={
                                notification.isRead
                                    ? "notification read"
                                    : "notification unread"
                            }
                        >

                            <p>
                                {notification.message}
                            </p>

                            <small>
                                {notification.type}
                            </small>

                            {!notification.isRead && (
                                <button
                                    onClick={() =>
                                        handleRead(
                                            notification._id
                                        )
                                    }
                                >
                                    Mark as read
                                </button>
                            )}

                        </div>

                    )
                )

            )}

        </div>
    );
};

export default Notifications;