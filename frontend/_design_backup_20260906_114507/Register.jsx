import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import { registerUser } from "../api/authApi";


function Register() {

    const navigate = useNavigate();


    const [formData, setFormData] = useState({

        username: "",

        email: "",

        password: "",

        confirmPassword: "",

    });


    const [error, setError] = useState("");

    const [loading, setLoading] = useState(false);


    const handleChange = (event) => {

        const {

            name,

            value

        } = event.target;


        setFormData((previousData) => ({

            ...previousData,

            [name]: value,

        }));

    };


    const handleSubmit = async (event) => {

        event.preventDefault();

        setError("");


        if (

            formData.password !==

            formData.confirmPassword

        ) {

            setError("Passwords do not match.");

            return;

        }


        if (formData.password.length < 6) {

            setError(

                "Password must be at least 6 characters long."

            );

            return;

        }


        setLoading(true);


        try {

            await registerUser({

                username: formData.username,

                email: formData.email,

                password: formData.password,

            });


            navigate("/");

        } catch (error) {

            if (error.response) {

                setError(

                    error.response.data.detail ||

                    "Registration failed."

                );

            } else {

                setError(

                    "Unable to connect to the server."

                );

            }

        } finally {

            setLoading(false);

        }

    };


    return (

        <main className="login-page">

            <div className="login-glow" />


            <section className="login-card">


                <div className="login-brand">

                    <div className="logo-mark">

                        ✦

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

                        Create your account

                    </h2>


                    <p>

                        Start your personal health journey with HealthMate AI.

                    </p>

                </div>


                {

                    error && (

                        <div className="login-error">

                            {error}

                        </div>

                    )

                }


                <form onSubmit={handleSubmit}>


                    <div className="form-group">

                        <label>

                            Username

                        </label>


                        <input

                            className="form-input"

                            type="text"

                            name="username"

                            placeholder="Choose a username"

                            value={formData.username}

                            onChange={handleChange}

                            required

                        />

                    </div>


                    <div className="form-group">

                        <label>

                            Email address

                        </label>


                        <input

                            className="form-input"

                            type="email"

                            name="email"

                            placeholder="you@example.com"

                            value={formData.email}

                            onChange={handleChange}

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

                            name="password"

                            placeholder="Create a password"

                            value={formData.password}

                            onChange={handleChange}

                            required

                        />

                    </div>


                    <div className="form-group">

                        <label>

                            Confirm password

                        </label>


                        <input

                            className="form-input"

                            type="password"

                            name="confirmPassword"

                            placeholder="Confirm your password"

                            value={formData.confirmPassword}

                            onChange={handleChange}

                            required

                        />

                    </div>


                    <button

                        className="login-button"

                        type="submit"

                        disabled={loading}

                    >

                        {

                            loading

                                ? "Creating account..."

                                : "Create account"

                        }

                    </button>


                </form>


                <p className="auth-switch">

                    Already have an account?

                    {" "}

                    <Link to="/">

                        Sign in

                    </Link>

                </p>


            </section>


        </main>

    );

}


export default Register;