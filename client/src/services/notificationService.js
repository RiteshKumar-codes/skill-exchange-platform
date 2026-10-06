import api from "./api";

const getNotifications = async () => {
    const response = await api.get("/notifications");

    return response.data;
};

const markNotificationAsRead = async (notificationId) => {
    const response = await api.put(`/notifications/read/${notificationId}`);

    return response.data;
};

export { getNotifications, markNotificationAsRead};
