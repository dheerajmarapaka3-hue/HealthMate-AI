import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import apiClient from "../api/apiClient";
import { getMyProfile } from "../api/profileApi";

function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();

        setLoading(true);
        setError("");

        try {
            const response = await apiClient.post(
                "/auth/login",
                {
                    email,
                    password,
                }
            );

            const accessToken =
                response.data.access_token;

            localStorage.setItem(
                "access_token",
                accessToken
            );

            try {
                await getMyProfile();

                navigate("/chat");

            } catch (profileError) {
                if (
                    profileError.response?.status === 404
                ) {
                    navigate("/profile-setup");
                } else {
                    throw profileError;
                }
            }

        } catch (loginError) {
            setError(
                loginError.response?.data?.detail ||
                "Login failed. Please try again."
            );

        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="login-page">

            <div className="login-glow" />

            <section className="login-card">

                <div className="login-brand">

                    <div className="logo-mark">
                        +
                    </div>

                    <div className="brand-text">

                        <h1>
                            HealthMate AI
                        </h1>

                        <p>
                            Your intelligent health companion
                        </p>

                    </div>

                </div>

                <div className="login-heading">

                    <h2>
                        Welcome back
                    </h2>

                    <p>
                        Sign in to continue your HealthMate journey.
                    </p>

                </div>

                {error && (
                    <div className="login-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="form-group">

                        <label>
                            Email
                        </label>

                        <input
                            className="form-input"
                            type="email"
                            value={email}
                            onChange={(event) =>
                                setEmail(event.target.value)
                            }
                            placeholder="you@example.com"
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label>
                            Password
                        </label>

                        <input
                            className="form-input"
                            type="password"
                            value={password}
                            onChange={(event) =>
                                setPassword(event.target.value)
                            }
                            placeholder="Enter your password"
                            required
                        />

                    </div>

                    <button
                        className="login-button"
                        type="submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Signing in..."
                            : "Sign in"}
                    </button>

                </form>

                <p className="auth-switch">

                    Don't have an account?{" "}

                    <Link to="/register">
                        Create one
                    </Link>

                </p>

            </section>

        </main>
    );
}

export default Login;