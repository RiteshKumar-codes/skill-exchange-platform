import { useCallback, useEffect, useState } from "react";

import { searchUsers } from "../services/searchService";
import {
    sendConnectionRequest
} from "../services/connectionService";

import UserCard from "../components/UserCard";
import { useNavigate } from "react-router-dom";

const Search = () => {
    const navigate = useNavigate();

    const [filters, setFilters] = useState({
        skill: "",
        city: "",
        name: ""
    });

    const [users, setUsers] = useState([]);

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [connectingId, setConnectingId] =
        useState(null);

    const [message, setMessage] = useState("");

    const fetchUsers = useCallback(async (
        selectedPage = 1
    ) => {
        try {
            setLoading(true);
            setError("");
            setMessage("");

            const params = {
                page: selectedPage,
                limit: 10
            };

            if (filters.skill.trim()) {
                params.skill =
                    filters.skill.trim();
            }

            if (filters.city.trim()) {
                params.city =
                    filters.city.trim();
            }

            if (filters.name.trim()) {
                params.name =
                    filters.name.trim();
            }

            const data =
                await searchUsers(params);

            setUsers(data.users || []);

            setPage(
                data.currentPage ||
                selectedPage
            );

            setTotalPages(
                data.totalPage ||
                data.totalPages ||
                1
            );

        } catch (error) {

            console.error(
                "Search error:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to search users"
            );

        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            fetchUsers(1);
        }, 250);

        return () => window.clearTimeout(timeoutId);
    }, [fetchUsers]);

    const handleChange = (event) => {
        const {
            name,
            value
        } = event.target;

        setFilters((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSearch = (event) => {
        event.preventDefault();

        setPage(1);

        fetchUsers(1);
    };

    const handleConnect = async (receiverId) => {
        try {
            setConnectingId(receiverId);
            setMessage("");
            setError("");

            await sendConnectionRequest(
                receiverId
            );

            setMessage(
                "Connection request sent successfully."
            );

        } catch (error) {

            console.error(
                "Connection request error:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to send connection request"
            );

        } finally {
            setConnectingId(null);
        }
    };

    const handlePrevious = () => {
        if (page > 1) {
            fetchUsers(page - 1);
        }
    };

    const handleNext = () => {
        if (page < totalPages) {
            fetchUsers(page + 1);
        }
    };

    return (
        <div className="page-container search-container">
            <div className="page-heading">
                <div>
                    <span className="eyebrow">Community</span>
                    <h1>Discover people</h1>
                    <p>Find people who can teach you or learn from you.</p>
                </div>
            </div>

            <form
                onSubmit={handleSearch}
                className="search-form"
            >

                <input
                    name="skill"
                    value={filters.skill}
                    onChange={handleChange}
                    placeholder="Search by skill"
                />

                <input
                    name="city"
                    value={filters.city}
                    onChange={handleChange}
                    placeholder="Search by city"
                />

                <input
                    name="name"
                    value={filters.name}
                    onChange={handleChange}
                    placeholder="Search by name"
                />

                <button type="submit">
                    Search
                </button>

            </form>

            {error && (
                <p role="alert">
                    {error}
                </p>
            )}

            {message && (
                <p role="status">
                    {message}
                </p>
            )}

            {loading ? (
                <p>
                    Searching users...
                </p>
            ) : users.length === 0 ? (
                <p>
                    No users found.
                </p>
            ) : (
                <div className="users-grid">

                    {users.map((user) => (
                        <UserCard
                            key={user._id}
                            user={user}
                            onConnect={
                                handleConnect
                            }
                            onBookSession={(selectedUser) =>
                                navigate("/sessions", {
                                    state: {
                                        mentor: selectedUser
                                    }
                                })
                            }
                            connecting={
                                connectingId ===
                                user._id
                            }
                        />
                    ))}

                </div>
            )}

            {totalPages > 1 && (
                <div className="pagination">

                    <button
                        onClick={handlePrevious}
                        disabled={
                            page === 1 ||
                            loading
                        }
                    >
                        Previous
                    </button>

                    <span>
                        Page {page} of {totalPages}
                    </span>

                    <button
                        onClick={handleNext}
                        disabled={
                            page === totalPages ||
                            loading
                        }
                    >
                        Next
                    </button>

                </div>
            )}

        </div>
    );
};

export default Search;