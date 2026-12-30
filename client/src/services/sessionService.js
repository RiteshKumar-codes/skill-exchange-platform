import api from "./api";

export const createSession = async (sessionData) => {
    const response = await api.post(
        "/sessions",
        sessionData
    );

    return response.data;
};

export const getMySessions = async () => {
    const response = await api.get(
        "/sessions/my-sessions"
    );

    return response.data;
};

export const acceptSession = async (sessionId) => {
    const response = await api.put(
        `/sessions/${sessionId}/accept`
    );

    return response.data;
};

export const rejectSession = async (sessionId) => {
    const response = await api.put(
        `/sessions/${sessionId}/reject`
    );

    return response.data;
};

export const completeSession = async (sessionId) => {
    const response = await api.put(
        `/sessions/${sessionId}/complete`
    );

    return response.data;
};
