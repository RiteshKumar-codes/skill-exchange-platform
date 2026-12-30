import { useEffect, useState } from "react";

import {
    getProfile,
    updateProfile
} from "../services/profileService";

import { useAuth } from "../context/AuthContext";

const Profile = () => {
    const { logout } = useAuth();

    const [profile, setProfile] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        bio: "",
        city: "",
        skillsOffered: "",
        skillsWanted: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getProfile();

                const currentUser =
                    data.user || data;

                setProfile(currentUser);

                setFormData({
                    name: currentUser.name || "",
                    bio: currentUser.bio || "",
                    city: currentUser.city || "",
                    skillsOffered:
                        currentUser.skillsOffered?.join(", ") || "",
                    skillsWanted:
                        currentUser.skillsWanted?.join(", ") || ""
                });

            } catch (error) {
                console.error(
                    "Profile fetch error:",
                    error
                );

                setError(
                    error.response?.data?.message ||
                    "Failed to load profile"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const handleChange = (event) => {
        const {
            name,
            value
        } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");
        setSaving(true);

        try {
            const updatedData = {
                name: formData.name.trim(),

                bio: formData.bio.trim(),

                city: formData.city.trim(),

                skillsOffered:
                    formData.skillsOffered
                        .split(",")
                        .map((skill) => skill.trim())
                        .filter(Boolean),

                skillsWanted:
                    formData.skillsWanted
                        .split(",")
                        .map((skill) => skill.trim())
                        .filter(Boolean)
            };

            const data =
                await updateProfile(updatedData);

            const updatedUser =
                data.user || data;

            setProfile(updatedUser);

            setFormData({
                name: updatedUser.name || "",
                bio: updatedUser.bio || "",
                city: updatedUser.city || "",
                skillsOffered:
                    updatedUser.skillsOffered?.join(", ") || "",
                skillsWanted:
                    updatedUser.skillsWanted?.join(", ") || ""
            });

            setSuccess(
                "Profile updated successfully"
            );

        } catch (error) {
            console.error(
                "Profile update error:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to update profile"
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="page-container">
                <div className="page-heading">
                    <h1>My Profile</h1>
                </div>
                <div className="profile-loading">Loading profile...</div>
            </div>
        );
    }

    if (error && !profile) {
        return (
            <div>
                <h1>My Profile</h1>

                <p role="alert">
                    {error}
                </p>

                <button onClick={logout}>
                    Logout
                </button>
            </div>
        );
    }

    return (
        <div className="page-container profile-page">
            <div className="page-heading">
                <div>
                    <span className="eyebrow">Account</span>
                    <h1>My Profile</h1>
                </div>
            </div>

            {error && (
                <p className="alert error" role="alert">
                    {error}
                </p>
            )}

            {success && (
                <p className="alert success" role="status">
                    {success}
                </p>
            )}

            <div className="profile-layout">
                <aside className="profile-summary">
                    <div className="profile-avatar">
                        {profile?.name
                            ?.split(" ")
                            .map((part) => part[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase() || "ME"}
                    </div>
                    <h2>{profile?.name}</h2>
                    <p>{profile?.email}</p>
                    {profile?.city && <p className="profile-location">{profile.city}</p>}
                    <button
                        className="button button-danger"
                        type="button"
                        onClick={logout}
                    >
                        Sign out
                    </button>
                </aside>

                <form className="profile-form" onSubmit={handleSubmit}>
                    <div className="form-section">
                        <h2>Personal information</h2>
                        <div className="field-grid">
                            <div className="form-field">
                                <label htmlFor="name">Name</label>
                                <input
                                    id="name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="form-field">
                                <label htmlFor="city">City</label>
                                <input
                                    id="city"
                                    name="city"
                                    value={formData.city}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                        <div className="form-field">
                            <label htmlFor="bio">Bio</label>
                            <textarea
                                id="bio"
                                name="bio"
                                value={formData.bio}
                                onChange={handleChange}
                                rows="4"
                            />
                        </div>
                    </div>

                    <div className="form-section">
                        <h2>Skills</h2>
                        <div className="form-field">
                            <label htmlFor="skillsOffered">Skills I offer</label>
                            <input
                                id="skillsOffered"
                                name="skillsOffered"
                                value={formData.skillsOffered}
                                onChange={handleChange}
                                placeholder="JavaScript, React, Node.js"
                            />
                        </div>
                        <div className="form-field">
                            <label htmlFor="skillsWanted">Skills I want to learn</label>
                            <input
                                id="skillsWanted"
                                name="skillsWanted"
                                value={formData.skillsWanted}
                                onChange={handleChange}
                                placeholder="Python, AWS, Docker"
                            />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button
                            className="button button-primary"
                            type="submit"
                            disabled={saving}
                        >
                            {saving ? "Saving..." : "Save changes"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Profile;