import { useEffect, useState } from "react";
import {
    createHealthMeasurement,
    createMedication,
    deleteHealthMeasurement,
    deleteMedication,
    getHealthMeasurements,
    getMedications,
} from "../api/healthTrackingApi";


const initialMedication = {
    name: "",
    dosage: "",
    frequency: "",
    instructions: "",
    start_date: "",
    end_date: "",
    status: "active",
};


const initialMeasurement = {
    measurement_type: "Weight",
    value: "",
    secondary_value: "",
    unit: "kg",
    notes: "",
};


const measurementOptions = [
    { type: "Weight", unit: "kg", secondary: false },
    { type: "Blood Pressure", unit: "mmHg", secondary: true },
    { type: "Blood Glucose", unit: "mg/dL", secondary: false },
    { type: "Heart Rate", unit: "bpm", secondary: false },
    { type: "Temperature", unit: "°C", secondary: false },
    { type: "Oxygen Saturation", unit: "%", secondary: false },
    { type: "Other", unit: "", secondary: false },
];


function HealthTracking() {
    const [medications, setMedications] = useState([]);
    const [measurements, setMeasurements] = useState([]);

    const [medication, setMedication] = useState(initialMedication);
    const [measurement, setMeasurement] = useState(initialMeasurement);

    const [loading, setLoading] = useState(true);
    const [savingMedication, setSavingMedication] = useState(false);
    const [savingMeasurement, setSavingMeasurement] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");


    async function loadData() {
        try {
            setLoading(true);
            setError("");

            const [medicationData, measurementData] = await Promise.all([
                getMedications(),
                getHealthMeasurements(),
            ]);

            setMedications(
                Array.isArray(medicationData) ? medicationData : []
            );

            setMeasurements(
                Array.isArray(measurementData) ? measurementData : []
            );
        } catch (err) {
            console.error("Failed to load health tracking data:", err);
            setError(
                err?.response?.data?.detail ||
                "Unable to load health tracking data."
            );
        } finally {
            setLoading(false);
        }
    }


    useEffect(() => {
        loadData();
    }, []);


    function clearMessages() {
        setError("");
        setSuccess("");
    }


    function handleMedicationChange(event) {
        const { name, value } = event.target;

        setMedication((current) => ({
            ...current,
            [name]: value,
        }));
    }


    function handleMeasurementChange(event) {
        const { name, value } = event.target;

        setMeasurement((current) => ({
            ...current,
            [name]: value,
        }));
    }


    function handleMeasurementTypeChange(event) {
        const type = event.target.value;
        const option = measurementOptions.find(
            (item) => item.type === type
        );

        setMeasurement((current) => ({
            ...current,
            measurement_type: type,
            unit: option?.unit || "",
            secondary_value: "",
        }));
    }


    async function handleMedicationSubmit(event) {
        event.preventDefault();
        clearMessages();

        if (!medication.name.trim()) {
            setError("Medication name is required.");
            return;
        }

        try {
            setSavingMedication(true);

            await createMedication({
                ...medication,
                name: medication.name.trim(),
            });

            setMedication(initialMedication);
            setSuccess("Medication added successfully.");
            await loadData();
        } catch (err) {
            console.error("Failed to add medication:", err);
            setError(
                err?.response?.data?.detail ||
                "Unable to add medication."
            );
        } finally {
            setSavingMedication(false);
        }
    }


    async function handleMeasurementSubmit(event) {
        event.preventDefault();
        clearMessages();

        if (
            measurement.value === "" ||
            measurement.value === null
        ) {
            setError("Measurement value is required.");
            return;
        }

        const value = Number(measurement.value);

        if (!Number.isFinite(value)) {
            setError("Measurement value must be numeric.");
            return;
        }

        let secondaryValue = null;

        if (measurement.secondary_value !== "") {
            secondaryValue = Number(measurement.secondary_value);

            if (!Number.isFinite(secondaryValue)) {
                setError("Secondary measurement must be numeric.");
                return;
            }
        }

        try {
            setSavingMeasurement(true);

            await createHealthMeasurement({
                measurement_type: measurement.measurement_type,
                value,
                secondary_value: secondaryValue,
                unit: measurement.unit,
                notes: measurement.notes,
            });

            setMeasurement(initialMeasurement);
            setSuccess("Health measurement recorded successfully.");
            await loadData();
        } catch (err) {
            console.error("Failed to record measurement:", err);
            setError(
                err?.response?.data?.detail ||
                "Unable to record health measurement."
            );
        } finally {
            setSavingMeasurement(false);
        }
    }


    async function handleDeleteMedication(id) {
        clearMessages();

        try {
            await deleteMedication(id);
            setSuccess("Medication removed successfully.");
            await loadData();
        } catch (err) {
            console.error("Failed to delete medication:", err);
            setError(
                err?.response?.data?.detail ||
                "Unable to remove medication."
            );
        }
    }


    async function handleDeleteMeasurement(id) {
        clearMessages();

        try {
            await deleteHealthMeasurement(id);
            setSuccess("Health measurement removed successfully.");
            await loadData();
        } catch (err) {
            console.error("Failed to delete measurement:", err);
            setError(
                err?.response?.data?.detail ||
                "Unable to remove health measurement."
            );
        }
    }


    return (
        <div className="dashboard-page">
            <div className="dashboard-container">

                <div className="dashboard-header">
                    <div>
                        <h1>Health Tracking</h1>
                        <p>
                            Keep track of medications and important health
                            measurements in one place.
                        </p>
                    </div>
                </div>


                {error && (
                    <div className="dashboard-error">
                        {error}
                    </div>
                )}


                {success && (
                    <div className="dashboard-success">
                        {success}
                    </div>
                )}


                <div className="dashboard-section">
                    <h2>Add Medication</h2>

                    <form onSubmit={handleMedicationSubmit}>
                        <div className="dashboard-profile-grid">

                            <div>
                                <label>Medication Name</label>
                                <input
                                    name="name"
                                    value={medication.name}
                                    onChange={handleMedicationChange}
                                    placeholder="e.g. Medication name"
                                    required
                                />
                            </div>

                            <div>
                                <label>Dosage</label>
                                <input
                                    name="dosage"
                                    value={medication.dosage}
                                    onChange={handleMedicationChange}
                                    placeholder="e.g. 500 mg"
                                />
                            </div>

                            <div>
                                <label>Frequency</label>
                                <input
                                    name="frequency"
                                    value={medication.frequency}
                                    onChange={handleMedicationChange}
                                    placeholder="e.g. Twice daily"
                                />
                            </div>

                            <div>
                                <label>Status</label>
                                <select
                                    name="status"
                                    value={medication.status}
                                    onChange={handleMedicationChange}
                                >
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>

                            <div>
                                <label>Start Date</label>
                                <input
                                    type="date"
                                    name="start_date"
                                    value={medication.start_date}
                                    onChange={handleMedicationChange}
                                />
                            </div>

                            <div>
                                <label>End Date</label>
                                <input
                                    type="date"
                                    name="end_date"
                                    value={medication.end_date}
                                    onChange={handleMedicationChange}
                                />
                            </div>

                            <div>
                                <label>Instructions</label>
                                <input
                                    name="instructions"
                                    value={medication.instructions}
                                    onChange={handleMedicationChange}
                                    placeholder="e.g. Take after food"
                                />
                            </div>

                        </div>

                        <button
                            type="submit"
                            className="dashboard-action-button"
                            disabled={savingMedication}
                            style={{ marginTop: "16px" }}
                        >
                            {savingMedication
                                ? "Adding..."
                                : "Add Medication"}
                        </button>
                    </form>
                </div>


                <div className="dashboard-section">
                    <h2>Current Medications</h2>

                    {loading ? (
                        <div className="dashboard-loading">
                            Loading medications...
                        </div>
                    ) : medications.length === 0 ? (
                        <div className="dashboard-empty">
                            No medications recorded yet.
                        </div>
                    ) : (
                        <div className="dashboard-profile-grid">
                            {medications.map((item) => (
                                <div
                                    className="dashboard-card"
                                    key={item.id}
                                >
                                    <div className="dashboard-card-title">
                                        {item.status === "active"
                                            ? "Active Medication"
                                            : "Inactive Medication"}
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

                                    {item.instructions && (
                                        <div className="dashboard-card-subtitle">
                                            Instructions: {item.instructions}
                                        </div>
                                    )}

                                    {(item.start_date || item.end_date) && (
                                        <div className="dashboard-card-subtitle">
                                            {item.start_date || "No start date"}
                                            {" → "}
                                            {item.end_date || "Ongoing"}
                                        </div>
                                    )}

                                    <button
                                        type="button"
                                        className="dashboard-action-button"
                                        onClick={() =>
                                            handleDeleteMedication(item.id)
                                        }
                                        style={{ marginTop: "12px" }}
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>


                <div className="dashboard-section">
                    <h2>Record Health Measurement</h2>

                    <form onSubmit={handleMeasurementSubmit}>
                        <div className="dashboard-profile-grid">

                            <div>
                                <label>Measurement</label>
                                <select
                                    value={measurement.measurement_type}
                                    onChange={handleMeasurementTypeChange}
                                >
                                    {measurementOptions.map((option) => (
                                        <option
                                            key={option.type}
                                            value={option.type}
                                        >
                                            {option.type}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label>Value</label>
                                <input
                                    type="number"
                                    step="any"
                                    name="value"
                                    value={measurement.value}
                                    onChange={handleMeasurementChange}
                                    placeholder="Enter value"
                                    required
                                />
                            </div>

                            {measurement.measurement_type ===
                                "Blood Pressure" && (
                                <div>
                                    <label>
                                        Diastolic Value
                                    </label>
                                    <input
                                        type="number"
                                        step="any"
                                        name="secondary_value"
                                        value={
                                            measurement.secondary_value
                                        }
                                        onChange={
                                            handleMeasurementChange
                                        }
                                        placeholder="e.g. 80"
                                    />
                                </div>
                            )}

                            <div>
                                <label>Unit</label>
                                <input
                                    name="unit"
                                    value={measurement.unit}
                                    onChange={handleMeasurementChange}
                                    placeholder="Unit"
                                />
                            </div>

                            <div>
                                <label>Notes</label>
                                <input
                                    name="notes"
                                    value={measurement.notes}
                                    onChange={handleMeasurementChange}
                                    placeholder="Optional notes"
                                />
                            </div>

                        </div>

                        <button
                            type="submit"
                            className="dashboard-action-button"
                            disabled={savingMeasurement}
                            style={{ marginTop: "16px" }}
                        >
                            {savingMeasurement
                                ? "Saving..."
                                : "Record Measurement"}
                        </button>
                    </form>
                </div>


                <div className="dashboard-section">
                    <h2>Measurement History</h2>

                    {loading ? (
                        <div className="dashboard-loading">
                            Loading measurements...
                        </div>
                    ) : measurements.length === 0 ? (
                        <div className="dashboard-empty">
                            No health measurements recorded yet.
                        </div>
                    ) : (
                        <div className="dashboard-profile-grid">
                            {measurements.map((item) => (
                                <div
                                    className="dashboard-card"
                                    key={item.id}
                                >
                                    <div className="dashboard-card-title">
                                        {item.measurement_type}
                                    </div>

                                    <div className="dashboard-card-value">
                                        {item.value}
                                        {item.secondary_value !== null &&
                                            item.secondary_value !==
                                                undefined
                                            ? ` / ${item.secondary_value}`
                                            : ""}
                                        {item.unit
                                            ? ` ${item.unit}`
                                            : ""}
                                    </div>

                                    {item.notes && (
                                        <div className="dashboard-card-subtitle">
                                            {item.notes}
                                        </div>
                                    )}

                                    <div className="dashboard-card-subtitle">
                                        {item.measured_at
                                            ? new Date(
                                                  item.measured_at
                                              ).toLocaleString()
                                            : ""}
                                    </div>

                                    <button
                                        type="button"
                                        className="dashboard-action-button"
                                        onClick={() =>
                                            handleDeleteMeasurement(
                                                item.id
                                            )
                                        }
                                        style={{ marginTop: "12px" }}
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>


                <div className="dashboard-section dashboard-note">
                    <h2>Important</h2>
                    <p>
                        Health tracking is for organization and monitoring.
                        It does not replace professional medical advice.
                        Medication information should be entered exactly as
                        prescribed by a qualified healthcare professional.
                    </p>
                </div>

            </div>
        </div>
    );
}


export default HealthTracking;
