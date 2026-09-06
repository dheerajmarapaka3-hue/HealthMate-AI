import { useState } from "react";

import {
    useNavigate,
} from "react-router-dom";

import {
    createMyProfile,
} from "../api/profileApi";


function ProfileSetup() {

    const navigate = useNavigate();


    const [formData, setFormData] = useState({

        age: "",

        gender: "",

        height_cm: "",

        weight_kg: "",

        activity_level: "",

        sleep_hours: "",

        dietary_preference: "",

        health_goals: "",

        allergies: "",

        existing_conditions: "",

        daily_step_goal: "",

        preferred_language: "English",

    });


    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");


    const handleChange = (event) => {

        const {
            name,
            value,
        } = event.target;


        setFormData((previousData) => ({

            ...previousData,

            [name]: value,

        }));

    };


    const handleSubmit = async (event) => {

        event.preventDefault();

        setError("");

        setLoading(true);


        try {

            const cleanedData = {


                ...formData,


                age: formData.age

                    ? Number(formData.age)

                    : null,


                height_cm: formData.height_cm

                    ? Number(formData.height_cm)

                    : null,


                weight_kg: formData.weight_kg

                    ? Number(formData.weight_kg)

                    : null,


                sleep_hours: formData.sleep_hours

                    ? Number(formData.sleep_hours)

                    : null,


                daily_step_goal: formData.daily_step_goal

                    ? Number(formData.daily_step_goal)

                    : null,

            };


            await createMyProfile(

                cleanedData

            );


            navigate("/chat");


        } catch (error) {

            if (error.response) {

                setError(

                    error.response.data.detail ||

                    "Unable to save profile."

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


    const handleSkip = () => {

        navigate("/chat");

    };


    return (

        <main className="profile-page">


            <section className="profile-card">


                <div className="profile-header">


                    <h1>

                        Personalize your HealthMate experience

                    </h1>


                    <p>

                        Share a few details so HealthMate AI can provide more relevant general health information.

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


                    <div className="profile-grid">


                        <div className="form-group">

                            <label>

                                Age

                            </label>


                            <input

                                className="form-input"

                                type="number"

                                name="age"

                                value={formData.age}

                                onChange={handleChange}

                                min="0"

                                max="120"

                            />

                        </div>


                        <div className="form-group">

                            <label>

                                Gender

                            </label>


                            <select

                                className="form-input"

                                name="gender"

                                value={formData.gender}

                                onChange={handleChange}

                            >

                                <option value="">

                                    Prefer not to say

                                </option>


                                <option value="Male">

                                    Male

                                </option>


                                <option value="Female">

                                    Female

                                </option>


                                <option value="Other">

                                    Other

                                </option>

                            </select>

                        </div>


                        <div className="form-group">

                            <label>

                                Height (cm)

                            </label>


                            <input

                                className="form-input"

                                type="number"

                                name="height_cm"

                                value={formData.height_cm}

                                onChange={handleChange}

                            />

                        </div>


                        <div className="form-group">

                            <label>

                                Weight (kg)

                            </label>


                            <input

                                className="form-input"

                                type="number"

                                name="weight_kg"

                                value={formData.weight_kg}

                                onChange={handleChange}

                            />

                        </div>


                        <div className="form-group">

                            <label>

                                Activity level

                            </label>


                            <select

                                className="form-input"

                                name="activity_level"

                                value={formData.activity_level}

                                onChange={handleChange}

                            >

                                <option value="">

                                    Select activity level

                                </option>


                                <option value="Sedentary">

                                    Sedentary

                                </option>


                                <option value="Lightly Active">

                                    Lightly Active

                                </option>


                                <option value="Moderately Active">

                                    Moderately Active

                                </option>


                                <option value="Very Active">

                                    Very Active

                                </option>

                            </select>

                        </div>


                        <div className="form-group">

                            <label>

                                Average sleep (hours)

                            </label>


                            <input

                                className="form-input"

                                type="number"

                                step="0.5"

                                name="sleep_hours"

                                value={formData.sleep_hours}

                                onChange={handleChange}

                            />

                        </div>


                    </div>


                    <div className="form-group">


                        <label>

                            Health goals

                        </label>


                        <textarea

                            className="form-input"

                            name="health_goals"

                            placeholder="For example: improve fitness, sleep better, manage stress..."

                            value={formData.health_goals}

                            onChange={handleChange}

                            rows="3"

                        />

                    </div>


                    <div className="form-group">


                        <label>

                            Allergies

                        </label>


                        <textarea

                            className="form-input"

                            name="allergies"

                            placeholder="List any known allergies, or write None"

                            value={formData.allergies}

                            onChange={handleChange}

                            rows="2"

                        />

                    </div>


                    <div className="form-group">


                        <label>

                            Existing health conditions

                        </label>


                        <textarea

                            className="form-input"

                            name="existing_conditions"

                            placeholder="Optional"

                            value={formData.existing_conditions}

                            onChange={handleChange}

                            rows="2"

                        />

                    </div>


                    <div className="profile-actions">


                        <button

                            className="login-button"

                            type="submit"

                            disabled={loading}

                        >

                            {

                                loading

                                    ? "Saving..."

                                    : "Save profile"

                            }

                        </button>


                        <button

                            className="profile-skip-button"

                            type="button"

                            onClick={handleSkip}

                        >

                            Skip for now

                        </button>


                    </div>


                </form>


            </section>

        </main>

    );

}


export default ProfileSetup;