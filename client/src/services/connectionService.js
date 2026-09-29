import api from "./api";

const sendConnectionRequest = async(receiverId) => {
    const response = await api.post(
        `/connections/send/${receiverId}`,
        {
            receiverId
        }
    );

    return response.data;
};

const getConnectionRequests = async () => {
    const response = await api.get(
        `/connections`
    );

    return response.data;
};

const acceptConnectionRequest = async (connectionId) => {
    const response = await api.put(
        `/connections/accept/${connectionId}`
    );

    return response.data;
};

const rejectConnectionRequest = async (connectionId) => {
    const response = await api.put(
        `/connections/reject/${connectionId}`
    );

    return response.data;
};

export {
    sendConnectionRequest,
    getConnectionRequests,
    acceptConnectionRequest,
    rejectConnectionRequest
};