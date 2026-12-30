import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {

    const { user, isAuthenticated, logout } = useAuth();

    return (
        <nav>
            <Link to="/">Skill Exchange</Link>

            {" | "}

            {isAuthenticated ? (
                <>
                    <Link to="/search">
                        Find People
                    </Link>

                    {" | "}

                    <Link to="/chat">
                        Chat
                    </Link>

                    {" | "}

                    <Link to="/sessions">
                        Sessions
                    </Link>

                    {" | "}

                    <Link to="/profile">
                        {user?.name || "My Profile"}
                    </Link>

                    {" | "}

                    <Link to="/notifications">
                        🔔 Notifications
                    </Link>

                    {" | "}

                    <button onClick={logout}>
                        Logout
                    </button>
                </>
            ) : (
                <>
                    <Link to="/login">
                        Login
                    </Link>

                    {" | "}

                    <Link to="/register">
                        Register
                    </Link>
                </>
            )}
        </nav>
    );
};

export default Navbar;
