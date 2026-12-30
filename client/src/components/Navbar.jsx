import { Link, NavLink } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {

    const { user, isAuthenticated, logout } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);
    const closeMenu = () => setMenuOpen(false);
    const initials = user?.name
        ?.split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    return (
        <nav className="navbar">
            <div className="nav-inner">
                <Link
                    className="brand"
                    to="/"
                    onClick={closeMenu}
                    aria-label="Skill Exchange home"
                >
                    <span className="brand-mark">SE</span>
                    <span>Skill Exchange</span>
                </Link>

                <button
                    className="nav-toggle"
                    type="button"
                    aria-label="Toggle navigation"
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen((open) => !open)}
                >
                    <span />
                    <span />
                    <span />
                </button>

                <div className={`nav-links ${menuOpen ? "open" : ""}`}>
                    {isAuthenticated ? (
                        <>
                            <NavLink to="/search" onClick={closeMenu}>
                                Discover
                            </NavLink>
                            <NavLink to="/sessions" onClick={closeMenu}>
                                Sessions
                            </NavLink>
                            <NavLink to="/chat" onClick={closeMenu}>
                                Chat
                            </NavLink>
                            <NavLink to="/notifications" onClick={closeMenu}>
                                Notifications
                            </NavLink>
                            <NavLink
                                className="profile-link"
                                to="/profile"
                                onClick={closeMenu}
                            >
                                <span className="nav-avatar">
                                    {initials || "ME"}
                                </span>
                                <span>{user?.name || "Profile"}</span>
                            </NavLink>
                            <button
                                className="nav-logout"
                                type="button"
                                onClick={() => {
                                    closeMenu();
                                    logout();
                                }}
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <NavLink to="/login" onClick={closeMenu}>
                                Log in
                            </NavLink>
                            <Link
                                className="nav-primary"
                                to="/register"
                                onClick={closeMenu}
                            >
                                Create account
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
