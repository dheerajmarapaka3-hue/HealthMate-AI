import { useEffect, useRef, useState } from "react";
import {
    getMedicalReports,
    uploadMedicalReport,
} from "../api/medicalReportsApi";


function MedicalReports() {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [selectedReport, setSelectedReport] = useState(null);
    const fileInputRef = useRef(null);


    async function loadReports() {
        try {
            setLoading(true);
            setError("");

            const data = await getMedicalReports();
            setReports(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Failed to load medical reports:", err);
            setError(
                err?.response?.data?.detail ||
                "Unable to load medical reports."
            );
        } finally {
            setLoading(false);
        }
    }


    useEffect(() => {
        loadReports();
    }, []);


    async function handleUpload(event) {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        setError("");
        setSuccess("");

        if (file.type !== "application/pdf") {
            setError("Please select a PDF medical report.");
            event.target.value = "";
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            setError("The PDF must be smaller than 10 MB.");
            event.target.value = "";
            return;
        }

        try {
            setUploading(true);

            const result = await uploadMedicalReport(file);

            setSuccess(
                result?.message ||
                "Medical report uploaded and analyzed successfully."
            );

            await loadReports();
        } catch (err) {
            console.error("Medical report upload failed:", err);
            setError(
                err?.response?.data?.detail ||
                "Unable to upload or analyze the medical report."
            );
        } finally {
            setUploading(false);
            event.target.value = "";
        }
    }


    function openReport(report) {
        setSelectedReport(report);
    }


    function closeReport() {
        setSelectedReport(null);
    }


    return (
        <div className="dashboard-page">
            <div className="dashboard-container">

                <div className="dashboard-header">
                    <div>
                        <h1>Medical Reports</h1>
                        <p>
                            Upload a PDF and let HealthMate explain the
                            information in simple language.
                        </p>
                    </div>

                    <div className="dashboard-actions">
                        <button
                            type="button"
                            className="dashboard-action-button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploading}
                        >
                            {uploading
                                ? "Analyzing Report..."
                                : "Upload Medical Report"}
                        </button>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="application/pdf,.pdf"
                            onChange={handleUpload}
                            style={{ display: "none" }}
                        />
                    </div>
                </div>


                {success && (
                    <div className="dashboard-success">
                        {success}
                    </div>
                )}


                {error && (
                    <div className="dashboard-error">
                        {error}
                    </div>
                )}


                <div className="dashboard-section">
                    <h2>Your Reports</h2>

                    {loading ? (
                        <div className="dashboard-loading">
                            Loading medical reports...
                        </div>
                    ) : reports.length === 0 ? (
                        <div className="dashboard-empty">
                            No medical reports uploaded yet.
                        </div>
                    ) : (
                        <div className="dashboard-profile-grid">
                            {reports.map((report) => (
                                <div
                                    className="dashboard-card"
                                    key={report.id}
                                >
                                    <div className="dashboard-card-title">
                                        Medical Report
                                    </div>

                                    <div className="dashboard-card-value">
                                        {report.filename}
                                    </div>

                                    <div className="dashboard-card-subtitle">
                                        {report.text_length ?? 0} characters
                                        extracted
                                    </div>

                                    <button
                                        type="button"
                                        className="dashboard-action-button"
                                        onClick={() => openReport(report)}
                                        style={{ marginTop: "12px" }}
                                    >
                                        View Report
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>


                {selectedReport && (
                    <div className="dashboard-section">
                        <div className="dashboard-header">
                            <div>
                                <h2>{selectedReport.filename}</h2>
                                <p>
                                    AI-generated explanation based on the
                                    extracted report text.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="dashboard-action-button"
                                onClick={closeReport}
                            >
                                Close
                            </button>
                        </div>

                        <div className="dashboard-note">
                            <h3>AI Summary</h3>

                            {selectedReport.summary ? (
                                <div style={{ whiteSpace: "pre-wrap" }}>
                                    {selectedReport.summary}
                                </div>
                            ) : (
                                <p>
                                    No AI summary is available for this
                                    report.
                                </p>
                            )}
                        </div>

                        <div className="dashboard-note">
                            <h3>Extracted Report Text</h3>

                            {selectedReport.extracted_text ? (
                                <div
                                    style={{
                                        whiteSpace: "pre-wrap",
                                        maxHeight: "500px",
                                        overflowY: "auto",
                                    }}
                                >
                                    {selectedReport.extracted_text}
                                </div>
                            ) : (
                                <p>
                                    No readable text was extracted from this
                                    PDF.
                                </p>
                            )}
                        </div>
                    </div>
                )}


                <div className="dashboard-section dashboard-note">
                    <h2>Important</h2>

                    <p>
                        HealthMate provides informational explanations and
                        does not diagnose medical conditions. AI-generated
                        information should be reviewed with a qualified
                        healthcare professional, especially when a report
                        contains abnormal, critical, or concerning findings.
                    </p>
                </div>

            </div>
        </div>
    );
}


export default MedicalReports;
