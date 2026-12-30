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
        return (
            <div className="page-container notifications-container">
                <div className="page-heading">
                    <h1>Notifications</h1>
                </div>
                <p>Loading notifications...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="page-container notifications-container">
                <p className="alert error">{error}</p>
            </div>
        );
    }

    return (
        <div className="notifications-container">
            <div className="page-heading">
                <div>
                    <span className="eyebrow">Updates</span>
                    <h1>Notifications</h1>
                    <p>Stay up to date with requests and activity.</p>
                </div>
            </div>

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
                            {notification.createdAt && (
                                <time>
                                    {new Date(notification.createdAt).toLocaleString()}
                                </time>
                            )}

                            {!notification.isRead && (
                                <button
                                    className="notification-read-button"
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