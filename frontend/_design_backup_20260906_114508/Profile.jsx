import { useEffect, useState } from "react";

import {
    createMyProfile,
    getMyProfile,
    updateMyProfile,
} from "../api/profileApi";


const initialFormData = {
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
};


function Profile() {

    const [formData, setFormData] = useState(
        initialFormData
    );

    const [loading, setLoading] = useState(true);

    const [saving, setSaving] = useState(false);

    const [profileExists, setProfileExists] = useState(
        false
    );

    const [message, setMessage] = useState("");

    const [error, setError] = useState("");


    useEffect(() => {

        loadProfile();

    }, []);


    async function loadProfile() {

        try {

            const profile = await getMyProfile();

            setFormData({

                age: profile.age ?? "",

                gender: profile.gender ?? "",

                height_cm: profile.height_cm ?? "",

                weight_kg: profile.weight_kg ?? "",

                activity_level:
                    profile.activity_level ?? "",

                sleep_hours:
                    profile.sleep_hours ?? "",

                dietary_preference:
                    profile.dietary_preference ?? "",

                health_goals:
                    profile.health_goals ?? "",

                allergies:
                    profile.allergies ?? "",

                existing_conditions:
                    profile.existing_conditions ?? "",

                daily_step_goal:
                    profile.daily_step_goal ?? "",

                preferred_language:
                    profile.preferred_language ||
                    "English",

            });

            setProfileExists(true);

        } catch (error) {

            if (
                error.response?.status === 404
            ) {

                setProfileExists(false);

            } else {

                setError(
                    "Unable to load your profile."
                );

            }

        } finally {

            setLoading(false);

        }

    }


    function handleChange(event) {

        const {
            name,
            value,
        } = event.target;


        setFormData(
            previousData => ({

                ...previousData,

                [name]: value,

            })
        );

    }


    async function handleSubmit(event) {

        event.preventDefault();

        setSaving(true);

        setMessage("");

        setError("");


        const profileData = {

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


        try {

            if (profileExists) {

                await updateMyProfile(
                    profileData
                );

                setMessage(
                    "Profile updated successfully."
                );

            } else {

                await createMyProfile(
                    profileData
                );

                setProfileExists(true);

                setMessage(
                    "Profile created successfully."
                );

            }

        } catch (error) {

            setError(

                error.response?.data?.detail ||

                "Unable to save your profile."

            );

        } finally {

            setSaving(false);

        }

    }


    if (loading) {

        return (

            <main className="profile-page">

                <section className="profile-card">

                    <p>

                        Loading your profile...

                    </p>

                </section>

            </main>

        );

    }


    return (

        <main className="profile-page">

            <section className="profile-card">

                <div className="profile-header">

                    <h1>

                        Your Health Profile

                    </h1>

                    <p>

                        Help HealthMate AI understand your
                        health goals and preferences.

                    </p>

                </div>


                {message && (

                    <div className="profile-success">

                        {message}

                    </div>

                )}


                {error && (

                    <div className="login-error">

                        {error}

                    </div>

                )}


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

                                Activity Level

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

                                Sleep Hours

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

                            Dietary Preference

                        </label>

                        <input

                            className="form-input"

                            type="text"

                            name="dietary_preference"

                            value={formData.dietary_preference}

                            onChange={handleChange}

                        />

                    </div>


                    <div className="form-group">

                        <label>

                            Health Goals

                        </label>

                        <textarea

                            className="form-input"

                            name="health_goals"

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

                            value={formData.allergies}

                            onChange={handleChange}

                            rows="2"

                        />

                    </div>


                    <div className="form-group">

                        <label>

                            Existing Conditions

                        </label>

                        <textarea

                            className="form-input"

                            name="existing_conditions"

                            value={formData.existing_conditions}

                            onChange={handleChange}

                            rows="2"

                        />

                    </div>


                    <div className="form-group">

                        <label>

                            Daily Step Goal

                        </label>

                        <input

                            className="form-input"

                            type="number"

                            name="daily_step_goal"

                            value={formData.daily_step_goal}

                            onChange={handleChange}

                        />

                    </div>


                    <div className="form-group">

                        <label>

                            Preferred Language

                        </label>

                        <input

                            className="form-input"

                            type="text"

                            name="preferred_language"

                            value={formData.preferred_language}

                            onChange={handleChange}

                        />

                    </div>


                    <button

                        className="login-button"

                        type="submit"

                        disabled={saving}

                    >

                        {saving

                            ? "Saving..."

                            : "Save Profile"}

                    </button>


                </form>

            </section>

        </main>

    );

}


export default Profile;