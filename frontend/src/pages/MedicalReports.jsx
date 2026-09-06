import { useEffect, useRef, useState } from "react";
import {
    FileText,
    Upload,
    Sparkles,
    Eye,
    X,
    ShieldCheck,
    FileCheck2,
    Clock3,
} from "lucide-react";
import {
    getMedicalReports,
    getMedicalReport,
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

    async function openReport(report) {
        try {
            setError("");
            const fullReport = await getMedicalReport(report.id);
            setSelectedReport(fullReport);
        } catch (err) {
            console.error("Failed to load medical report:", err);
            setError(
                err?.response?.data?.detail ||
                "Unable to load the selected medical report."
            );
        }
    }

    function closeReport() {
        setSelectedReport(null);
    }

    return (
        <div className="hm-reports-page">
            <div className="hm-reports-container">

                <header className="hm-reports-header">
                    <div>
                        <div className="hm-eyebrow">
                            <FileText size={14} />
                            HEALTH DOCUMENTS
                        </div>

                        <h1>Medical Reports</h1>

                        <p>
                            Upload your medical reports and let HealthMate AI
                            explain the information in simple language.
                        </p>
                    </div>

                    <div className="hm-reports-header-badge">
                        <ShieldCheck size={17} />
                        Private &amp; Secure
                    </div>
                </header>

                <section className="hm-report-upload-card">
                    <div className="hm-upload-icon">
                        <Upload size={25} />
                    </div>

                    <div className="hm-upload-content">
                        <span className="hm-section-label">
                            ANALYZE A NEW REPORT
                        </span>

                        <h2>Upload a medical PDF</h2>

                        <p>
                            HealthMate will extract the readable text and
                            generate an AI-powered explanation of the report.
                        </p>

                        <div className="hm-upload-meta">
                            <span>
                                <FileCheck2 size={14} />
                                PDF only
                            </span>

                            <span>
                                <Clock3 size={14} />
                                Maximum 10 MB
                            </span>
                        </div>
                    </div>

                    <div className="hm-upload-action">
                        <button
                            type="button"
                            className="hm-primary-button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploading}
                        >
                            {uploading ? (
                                <>
                                    <span className="hm-spinner" />
                                    Analyzing...
                                </>
                            ) : (
                                <>
                                    <Upload size={17} />
                                    Upload Report
                                </>
                            )}
                        </button>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="application/pdf,.pdf"
                            onChange={handleUpload}
                            style={{ display: "none" }}
                        />
                    </div>
                </section>

                {success && (
                    <div className="hm-feedback hm-feedback-success">
                        <ShieldCheck size={17} />
                        <span>{success}</span>
                    </div>
                )}

                {error && (
                    <div className="hm-feedback hm-feedback-error">
                        <X size={17} />
                        <span>{error}</span>
                    </div>
                )}

                <section className="hm-reports-section">
                    <div className="hm-section-heading">
                        <div>
                            <span className="hm-section-label">
                                DOCUMENT LIBRARY
                            </span>
                            <h2>Your Reports</h2>
                        </div>

                        <span className="hm-report-count">
                            {reports.length}{" "}
                            {reports.length === 1 ? "report" : "reports"}
                        </span>
                    </div>

                    {loading ? (
                        <div className="hm-reports-state">
                            <div className="hm-loading-orb">
                                <FileText size={23} />
                            </div>
                            <h3>Loading your reports</h3>
                            <p>Fetching your medical documents...</p>
                        </div>
                    ) : reports.length === 0 ? (
                        <div className="hm-reports-state hm-empty-state">
                            <div className="hm-empty-icon">
                                <FileText size={25} />
                            </div>

                            <h3>No medical reports yet</h3>

                            <p>
                                Upload your first PDF report to have HealthMate
                                analyze and explain it.
                            </p>

                            <button
                                type="button"
                                className="hm-secondary-button"
                                onClick={() =>
                                    fileInputRef.current?.click()
                                }
                            >
                                <Upload size={16} />
                                Upload your first report
                            </button>
                        </div>
                    ) : (
                        <div className="hm-report-grid">
                            {reports.map((report) => (
                                <article
                                    className="hm-report-card"
                                    key={report.id}
                                >
                                    <div className="hm-report-card-top">
                                        <div className="hm-report-file-icon">
                                            <FileText size={21} />
                                        </div>

                                        <span className="hm-report-status">
                                            <span />
                                            Analyzed
                                        </span>
                                    </div>

                                    <div className="hm-report-card-body">
                                        <span className="hm-report-type">
                                            MEDICAL REPORT
                                        </span>

                                        <h3 title={report.filename}>
                                            {report.filename}
                                        </h3>

                                        <p>
                                            {report.text_length ?? 0} characters
                                            extracted
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        className="hm-report-view-button"
                                        onClick={() => openReport(report)}
                                    >
                                        <Eye size={16} />
                                        View Report
                                    </button>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                {selectedReport && (
                    <section className="hm-report-detail">
                        <div className="hm-detail-header">
                            <div className="hm-detail-title">
                                <div className="hm-report-file-icon">
                                    <FileText size={21} />
                                </div>

                                <div>
                                    <span className="hm-section-label">
                                        REPORT DETAILS
                                    </span>

                                    <h2>{selectedReport.filename}</h2>

                                    <p>
                                        AI-generated explanation based on the
                                        extracted report text.
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                className="hm-close-button"
                                onClick={closeReport}
                                aria-label="Close report"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="hm-detail-grid">
                            <article className="hm-detail-card hm-summary-card">
                                <div className="hm-detail-card-heading">
                                    <div className="hm-detail-card-icon">
                                        <Sparkles size={18} />
                                    </div>

                                    <div>
                                        <span>AI INSIGHTS</span>
                                        <h3>AI Summary</h3>
                                    </div>
                                </div>

                                {selectedReport.summary ? (
                                    <div
                                        className="hm-report-text"
                                        style={{ whiteSpace: "pre-wrap" }}
                                    >
                                        {selectedReport.summary}
                                    </div>
                                ) : (
                                    <p className="hm-no-content">
                                        No AI summary is available for this
                                        report.
                                    </p>
                                )}
                            </article>

                            <article className="hm-detail-card hm-extracted-card">
                                <div className="hm-detail-card-heading">
                                    <div className="hm-detail-card-icon">
                                        <FileText size={18} />
                                    </div>

                                    <div>
                                        <span>DOCUMENT CONTENT</span>
                                        <h3>Extracted Report</h3>
                                    </div>

                                    {selectedReport.extracted_text && (
                                        <span className="hm-extracted-count">
                                            {selectedReport.extracted_text.length} characters
                                        </span>
                                    )}
                                </div>

                                {selectedReport.extracted_text ? (
                                    <div className="hm-extracted-reading">
                                        {selectedReport.extracted_text
                                            .split(/\n+/)
                                            .map((line, index) => (
                                                <p key={index}>
                                                    {line.trim() || "\u00A0"}
                                                </p>
                                            ))}
                                    </div>
                                ) : (
                                    <p className="hm-no-content">
                                        No readable text was extracted from
                                        this PDF.
                                    </p>
                                )}
                            </article>
                        </div>
                    </section>
                )}

                <section className="hm-reports-disclaimer">
                    <ShieldCheck size={18} />

                    <div>
                        <h3>Important health information</h3>

                        <p>
                            HealthMate provides informational explanations and
                            does not diagnose medical conditions. AI-generated
                            information should be reviewed with a qualified
                            healthcare professional, especially when a report
                            contains abnormal, critical, or concerning
                            findings.
                        </p>
                    </div>
                </section>

            </div>
        </div>
    );
}

export default MedicalReports;




