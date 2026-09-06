import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    HeartPulse,
    Activity,
    Scale,
    Droplets,
    MessageCircle,
    FileText,
    Pill,
    UserRound,
    Sparkles,
    ArrowUpRight,
    Moon,
    Gauge,
    ChevronRight,
} from "lucide-react";
import apiClient from "../api/apiClient";
import {
    getMedications,
    getHealthMeasurements,
} from "../api/healthTrackingApi";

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
    const latestBloodPressure =
        latestMeasurement("Blood Pressure");
    const latestHeartRate = latestMeasurement("Heart Rate");
    const latestGlucose = latestMeasurement("Blood Glucose");

    const activeMedications = medications.filter(
        (item) => item.status === "active"
    );

    if (loading) {
        return (
            <div className="hm-dashboard">
                <div className="hm-dashboard-loading">
                    <div className="hm-loading-icon">
                        <HeartPulse size={28} />
                    </div>
                    <div>
                        <strong>Loading your health dashboard</strong>
                        <span>Gathering your latest health data...</span>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="hm-dashboard">
                <div className="hm-dashboard-error">
                    <div>
                        <strong>Unable to load your dashboard</strong>
                        <span>{error}</span>
                    </div>
                    <button
                        type="button"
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

    const displayName =
        dashboard?.user?.name ||
        profile?.name ||
        "there";

    const bmi =
        dashboard?.bmi !== null &&
        dashboard?.bmi !== undefined
            ? dashboard.bmi
            : "—";

    return (
        <div className="hm-dashboard">
            <header className="hm-dashboard-header">
                <div>
                    <span className="hm-dashboard-eyebrow">
                        PERSONAL HEALTH SPACE
                    </span>

                    <h1>
                        Good to see you,{" "}
                        <span>{displayName}</span>
                    </h1>

                    <p>
                        Keep track of your health and stay connected
                        with HealthMate AI.
                    </p>
                </div>

                <Link
                    to="/chat"
                    className="hm-ai-badge"
                >
                    <Sparkles size={16} />
                    <span>AI Powered</span>
                    <ArrowUpRight size={15} />
                </Link>
            </header>

            <section className="hm-overview-grid">
                <div className="hm-overview-card hm-overview-feature">
                    <div className="hm-card-top">
                        <div className="hm-icon-box">
                            <UserRound size={19} />
                        </div>
                        <span>Profile</span>
                    </div>

                    <strong>{completionPercent}%</strong>

                    <div className="hm-progress">
                        <div
                            style={{
                                width: `${completionPercent}%`,
                            }}
                        />
                    </div>

                    <small>
                        {completion.completed || 0} of{" "}
                        {completion.total || 0} fields completed
                    </small>
                </div>

                <div className="hm-overview-card">
                    <div className="hm-card-top">
                        <div className="hm-icon-box">
                            <Gauge size={19} />
                        </div>
                        <span>BMI</span>
                    </div>

                    <strong>{bmi}</strong>

                    <small>
                        {dashboard?.bmi_category ||
                            "Add height and weight"}
                    </small>
                </div>

                <div className="hm-overview-card">
                    <div className="hm-card-top">
                        <div className="hm-icon-box">
                            <MessageCircle size={19} />
                        </div>
                        <span>Conversations</span>
                    </div>

                    <strong>
                        {dashboard?.conversation_count ?? 0}
                    </strong>

                    <small>HealthMate AI conversations</small>
                </div>

                <div className="hm-overview-card">
                    <div className="hm-card-top">
                        <div className="hm-icon-box">
                            <Activity size={19} />
                        </div>
                        <span>Messages</span>
                    </div>

                    <strong>
                        {dashboard?.message_count ?? 0}
                    </strong>

                    <small>Total health conversations</small>
                </div>
            </section>

            <div className="hm-dashboard-main-grid">
                <section className="hm-panel">
                    <div className="hm-panel-header">
                        <div>
                            <span className="hm-section-label">
                                HEALTH OVERVIEW
                            </span>
                            <h2>Latest measurements</h2>
                        </div>

                        <Link to="/health-tracking">
                            View tracking
                            <ChevronRight size={16} />
                        </Link>
                    </div>

                    <div className="hm-measurement-grid">
                        <div className="hm-measurement-card">
                            <div className="hm-measurement-icon">
                                <Scale size={19} />
                            </div>
                            <span>Weight</span>
                            <strong>
                                {latestWeight
                                    ? `${latestWeight.value} ${
                                          latestWeight.unit || ""
                                      }`
                                    : "—"}
                            </strong>
                        </div>

                        <div className="hm-measurement-card">
                            <div className="hm-measurement-icon">
                                <HeartPulse size={19} />
                            </div>
                            <span>Blood Pressure</span>
                            <strong>
                                {latestBloodPressure
                                    ? `${latestBloodPressure.value} / ${
                                          latestBloodPressure.secondary_value ??
                                          "-"
                                      }`
                                    : "—"}
                            </strong>
                            {latestBloodPressure?.unit && (
                                <small>
                                    {latestBloodPressure.unit}
                                </small>
                            )}
                        </div>

                        <div className="hm-measurement-card">
                            <div className="hm-measurement-icon">
                                <Activity size={19} />
                            </div>
                            <span>Heart Rate</span>
                            <strong>
                                {latestHeartRate
                                    ? `${latestHeartRate.value} ${
                                          latestHeartRate.unit || ""
                                      }`
                                    : "—"}
                            </strong>
                        </div>

                        <div className="hm-measurement-card">
                            <div className="hm-measurement-icon">
                                <Droplets size={19} />
                            </div>
                            <span>Blood Glucose</span>
                            <strong>
                                {latestGlucose
                                    ? `${latestGlucose.value} ${
                                          latestGlucose.unit || ""
                                      }`
                                    : "—"}
                            </strong>
                        </div>
                    </div>

                    <div className="hm-health-summary">
                        <div className="hm-summary-copy">
                            <span className="hm-section-label">
                                HEALTH PROFILE
                            </span>
                            <h3>Your personal health snapshot</h3>
                            <p>
                                Keep your profile information updated
                                so HealthMate AI can provide more
                                relevant guidance.
                            </p>
                        </div>

                        <div className="hm-profile-mini-grid">
                            <div>
                                <span>Age</span>
                                <strong>
                                    {profile.age ?? "—"}
                                </strong>
                            </div>

                            <div>
                                <span>Height</span>
                                <strong>
                                    {profile.height_cm
                                        ? `${profile.height_cm} cm`
                                        : "—"}
                                </strong>
                            </div>

                            <div>
                                <span>Weight</span>
                                <strong>
                                    {profile.weight_kg
                                        ? `${profile.weight_kg} kg`
                                        : "—"}
                                </strong>
                            </div>

                            <div>
                                <span>Sleep</span>
                                <strong>
                                    {profile.sleep_hours
                                        ? `${profile.sleep_hours}h`
                                        : "—"}
                                </strong>
                            </div>
                        </div>
                    </div>
                </section>

                <aside className="hm-ai-panel">
                    <div className="hm-ai-glow" />

                    <div className="hm-ai-panel-icon">
                        <Sparkles size={22} />
                    </div>

                    <span className="hm-section-label">
                        HEALTHMATE AI
                    </span>

                    <h2>Your personal health assistant.</h2>

                    <p>
                        Ask questions, understand your health data,
                        or get general guidance whenever you need it.
                    </p>

                    <Link
                        to="/chat"
                        className="hm-ai-button"
                    >
                        Open AI Assistant
                        <ArrowUpRight size={17} />
                    </Link>

                    <div className="hm-ai-status">
                        <span />
                        AI assistant available
                    </div>
                </aside>
            </div>

            <section className="hm-panel hm-actions-panel">
                <div className="hm-panel-header">
                    <div>
                        <span className="hm-section-label">
                            QUICK ACCESS
                        </span>
                        <h2>What would you like to do?</h2>
                    </div>
                </div>

                <div className="hm-action-grid">
                    <Link to="/chat" className="hm-action-card">
                        <div className="hm-action-icon">
                            <MessageCircle size={20} />
                        </div>
                        <div>
                            <strong>AI Assistant</strong>
                            <span>Chat with HealthMate AI</span>
                        </div>
                        <ArrowUpRight size={17} />
                    </Link>

                    <Link
                        to="/medical-reports"
                        className="hm-action-card"
                    >
                        <div className="hm-action-icon">
                            <FileText size={20} />
                        </div>
                        <div>
                            <strong>Medical Reports</strong>
                            <span>View and analyse reports</span>
                        </div>
                        <ArrowUpRight size={17} />
                    </Link>

                    <Link
                        to="/health-tracking"
                        className="hm-action-card"
                    >
                        <div className="hm-action-icon">
                            <Pill size={20} />
                        </div>
                        <div>
                            <strong>Health Tracking</strong>
                            <span>
                                {activeMedications.length} active
                                medication
                                {activeMedications.length === 1
                                    ? ""
                                    : "s"}
                            </span>
                        </div>
                        <ArrowUpRight size={17} />
                    </Link>

                    <Link
                        to="/profile"
                        className="hm-action-card"
                    >
                        <div className="hm-action-icon">
                            <UserRound size={20} />
                        </div>
                        <div>
                            <strong>Health Profile</strong>
                            <span>Update your information</span>
                        </div>
                        <ArrowUpRight size={17} />
                    </Link>
                </div>
            </section>

            <section className="hm-lower-grid">
                <div className="hm-panel">
                    <div className="hm-panel-header">
                        <div>
                            <span className="hm-section-label">
                                MEDICATIONS
                            </span>
                            <h2>Active medications</h2>
                        </div>

                        <Link to="/health-tracking">
                            Manage
                            <ChevronRight size={16} />
                        </Link>
                    </div>

                    {activeMedications.length === 0 ? (
                        <div className="hm-empty-state">
                            <Pill size={22} />
                            <span>
                                No active medications recorded.
                            </span>
                        </div>
                    ) : (
                        <div className="hm-medication-list">
                            {activeMedications
                                .slice(0, 4)
                                .map((item) => (
                                    <div
                                        className="hm-medication-item"
                                        key={item.id}
                                    >
                                        <div className="hm-medication-icon">
                                            <Pill size={18} />
                                        </div>

                                        <div>
                                            <strong>
                                                {item.name}
                                            </strong>

                                            <span>
                                                {item.dosage ||
                                                    "Dosage not specified"}
                                                {item.frequency
                                                    ? ` • ${item.frequency}`
                                                    : ""}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    )}
                </div>

                <div className="hm-panel">
                    <div className="hm-panel-header">
                        <div>
                            <span className="hm-section-label">
                                PROFILE
                            </span>
                            <h2>Personal details</h2>
                        </div>

                        <Link to="/profile">
                            Edit
                            <ChevronRight size={16} />
                        </Link>
                    </div>

                    <div className="hm-detail-list">
                        <div>
                            <span>Gender</span>
                            <strong>
                                {profile.gender || "Not provided"}
                            </strong>
                        </div>

                        <div>
                            <span>Activity</span>
                            <strong>
                                {profile.activity_level ||
                                    "Not provided"}
                            </strong>
                        </div>

                        <div>
                            <span>Height</span>
                            <strong>
                                {profile.height_cm
                                    ? `${profile.height_cm} cm`
                                    : "Not provided"}
                            </strong>
                        </div>

                        <div>
                            <span>Weight</span>
                            <strong>
                                {profile.weight_kg
                                    ? `${profile.weight_kg} kg`
                                    : "Not provided"}
                            </strong>
                        </div>
                    </div>
                </div>
            </section>

            <div className="hm-disclaimer">
                <span>Important</span>
                <p>
                    Health dashboard information is for organization
                    and general monitoring. BMI and recorded
                    measurements do not by themselves provide a
                    diagnosis. Consult a qualified healthcare
                    professional for medical decisions.
                </p>
            </div>
        </div>
    );
}

export default Dashboard;