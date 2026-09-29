import api from "./api";

const searchUsers = async (params = {}) => {
    const response = await api.get("users/search", {
        params
    });

    return response.data;

};

export { searchUsers};