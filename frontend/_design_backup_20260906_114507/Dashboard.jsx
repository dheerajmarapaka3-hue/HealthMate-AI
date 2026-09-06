import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import apiClient from "../api/apiClient";
import { getMedications, getHealthMeasurements } from "../api/healthTrackingApi";

function Dashboard() {
    const [dashboard, setDashboard] = useState(null);
    const [medications, setMedications] = useState([]);
    const [measurements, setMeasurements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function loadDashboard() {
        try {
            setLoading(true);
            setError("");

            const [dashboardResponse, medicationData, measurementData] =
                await Promise.all([
                    apiClient.get("/dashboard"),
                    getMedications(),
                    getHealthMeasurements(),
                ]);

            setDashboard(dashboardResponse.data);
            setMedications(
                Array.isArray(medicationData) ? medicationData : []
            );
            setMeasurements(
                Array.isArray(measurementData) ? measurementData : []
            );
        } catch (err) {
            console.error("Failed to load dashboard:", err);
            setError(
                err?.response?.data?.detail ||
                "Unable to load dashboard data."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadDashboard();
    }, []);

    function latestMeasurement(type) {
        return measurements.find(
            (item) => item.measurement_type === type
        );
    }

    const latestWeight = latestMeasurement("Weight");
    const latestBloodPressure = latestMeasurement("Blood Pressure");
    const latestHeartRate = latestMeasurement("Heart Rate");
    const latestGlucose = latestMeasurement("Blood Glucose");
    const activeMedications = medications.filter(
        (item) => item.status === "active"
    );

    if (loading) {
        return (
            <div className="dashboard-page">
                <div className="dashboard-container">
                    <div className="dashboard-loading">
                        Loading health dashboard...
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="dashboard-page">
                <div className="dashboard-container">
                    <div className="dashboard-error">{error}</div>
                    <button
                        type="button"
                        className="dashboard-action-button"
                        onClick={loadDashboard}
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    const profile = dashboard?.profile || {};
    const completion = dashboard?.profile_completion || {};
    const completionPercent =
        completion.total > 0
            ? Math.round(
                  (completion.completed / completion.total) * 100
              )
            : 0;

    return (
        <div className="dashboard-page">
            <div className="dashboard-container">

                <div className="dashboard-header">
                    <div>
                        <h1>Health Dashboard</h1>
                        <p>
                            Your health profile, activity and tracking
                            overview in one place.
                        </p>
                    </div>
                </div>

                <div className="dashboard-section">
                    <h2>Quick Overview</h2>

                    <div className="dashboard-profile-grid">

                        <div className="dashboard-card">
                            <div className="dashboard-card-title">
                                Profile Completion
                            </div>
                            <div className="dashboard-card-value">
                                {completionPercent}%
                            </div>
                            <div className="dashboard-card-subtitle">
                                {completion.completed || 0} of{" "}
                                {completion.total || 0} fields completed
                            </div>
                        </div>

                        <div className="dashboard-card">
                            <div className="dashboard-card-title">
                                BMI
                            </div>
                            <div className="dashboard-card-value">
                                {dashboard?.bmi ?? "Not available"}
                            </div>
                            <div className="dashboard-card-subtitle">
                                {dashboard?.bmi_category ||
                                    "Add height and weight to calculate"}
                            </div>
                        </div>

                        <div className="dashboard-card">
                            <div className="dashboard-card-title">
                                Conversations
                            </div>
                            <div className="dashboard-card-value">
                                {dashboard?.conversation_count ?? 0}
                            </div>
                            <div className="dashboard-card-subtitle">
                                HealthMate AI conversations
                            </div>
                        </div>

                        <div className="dashboard-card">
                            <div className="dashboard-card-title">
                                Messages
                            </div>
                            <div className="dashboard-card-value">
                                {dashboard?.message_count ?? 0}
                            </div>
                            <div className="dashboard-card-subtitle">
                                Total messages
                            </div>
                        </div>

                    </div>
                </div>

                <div className="dashboard-section">
                    <h2>Latest Health Measurements</h2>

                    <div className="dashboard-profile-grid">

                        <div className="dashboard-card">
                            <div className="dashboard-card-title">
                                Weight
                            </div>
                            <div className="dashboard-card-value">
                                {latestWeight
                                    ? `${latestWeight.value} ${latestWeight.unit || ""}`
                                    : "Not recorded"}
                            </div>
                        </div>

                        <div className="dashboard-card">
                            <div className="dashboard-card-title">
                                Blood Pressure
                            </div>
                            <div className="dashboard-card-value">
                                {latestBloodPressure
                                    ? `${latestBloodPressure.value} / ${latestBloodPressure.secondary_value ?? "-"} ${latestBloodPressure.unit || ""}`
                                    : "Not recorded"}
                            </div>
                        </div>

                        <div className="dashboard-card">
                            <div className="dashboard-card-title">
                                Heart Rate
                            </div>
                            <div className="dashboard-card-value">
                                {latestHeartRate
                                    ? `${latestHeartRate.value} ${latestHeartRate.unit || ""}`
                                    : "Not recorded"}
                            </div>
                        </div>

                        <div className="dashboard-card">
                            <div className="dashboard-card-title">
                                Blood Glucose
                            </div>
                            <div className="dashboard-card-value">
                                {latestGlucose
                                    ? `${latestGlucose.value} ${latestGlucose.unit || ""}`
                                    : "Not recorded"}
                            </div>
                        </div>

                    </div>
                </div>

                <div className="dashboard-section">
                    <h2>Medications</h2>

                    {activeMedications.length === 0 ? (
                        <div className="dashboard-empty">
                            No active medications recorded.
                        </div>
                    ) : (
                        <div className="dashboard-profile-grid">
                            {activeMedications.slice(0, 4).map((item) => (
                                <div
                                    className="dashboard-card"
                                    key={item.id}
                                >
                                    <div className="dashboard-card-title">
                                        Active Medication
                                    </div>

                                    <div className="dashboard-card-value">
                                        {item.name}
                                    </div>

                                    {item.dosage && (
                                        <div className="dashboard-card-subtitle">
                                            Dosage: {item.dosage}
                                        </div>
                                    )}

                                    {item.frequency && (
                                        <div className="dashboard-card-subtitle">
                                            Frequency: {item.frequency}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    <Link
                        to="/health-tracking"
                        className="dashboard-action-button"
                        style={{
                            display: "inline-block",
                            marginTop: "16px",
                            textDecoration: "none",
                        }}
                    >
                        Manage Health Tracking
                    </Link>
                </div>

                <div className="dashboard-section">
                    <h2>Health Profile</h2>

                    <div className="dashboard-profile-grid">
                        <div>
                            <strong>Age</strong>
                            <p>{profile.age ?? "Not provided"}</p>
                        </div>

                        <div>
                            <strong>Gender</strong>
                            <p>{profile.gender || "Not provided"}</p>
                        </div>

                        <div>
                            <strong>Height</strong>
                            <p>
                                {profile.height_cm
                                    ? `${profile.height_cm} cm`
                                    : "Not provided"}
                            </p>
                        </div>

                        <div>
                            <strong>Weight</strong>
                            <p>
                                {profile.weight_kg
                                    ? `${profile.weight_kg} kg`
                                    : "Not provided"}
                            </p>
                        </div>

                        <div>
                            <strong>Activity Level</strong>
                            <p>
                                {profile.activity_level ||
                                    "Not provided"}
                            </p>
                        </div>

                        <div>
                            <strong>Sleep</strong>
                            <p>
                                {profile.sleep_hours
                                    ? `${profile.sleep_hours} hours`
                                    : "Not provided"}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="dashboard-section">
                    <h2>Quick Actions</h2>

                    <div className="dashboard-profile-grid">

                        <Link
                            to="/chat"
                            className="dashboard-action-button"
                            style={{
                                textDecoration: "none",
                                textAlign: "center",
                            }}
                        >
                            Open HealthMate AI
                        </Link>

                        <Link
                            to="/profile"
                            className="dashboard-action-button"
                            style={{
                                textDecoration: "none",
                                textAlign: "center",
                            }}
                        >
                            Update Health Profile
                        </Link>

                        <Link
                            to="/medical-reports"
                            className="dashboard-action-button"
                            style={{
                                textDecoration: "none",
                                textAlign: "center",
                            }}
                        >
                            Medical Reports
                        </Link>

                        <Link
                            to="/health-tracking"
                            className="dashboard-action-button"
                            style={{
                                textDecoration: "none",
                                textAlign: "center",
                            }}
                        >
                            Health Tracking
                        </Link>

                    </div>
                </div>

                <div className="dashboard-section dashboard-note">
                    <h2>Important</h2>
                    <p>
                        Health dashboard information is for organization
                        and general monitoring. BMI and recorded
                        measurements do not by themselves provide a
                        diagnosis. Consult a qualified healthcare
                        professional for medical decisions.
                    </p>
                </div>

            </div>
        </div>
    );
}

export default Dashboard;
