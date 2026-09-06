import apiClient from "./apiClient";

export async function uploadMedicalReport(file) {
    const formData = new FormData();

    formData.append("file", file);

    const response = await apiClient.post(
        "/medical-reports",
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        }
    );

    return response.data;
}

export async function getMedicalReports() {
    const response = await apiClient.get(
        "/medical-reports"
    );

    return response.data;
}

export async function getMedicalReport(reportId) {
    const response = await apiClient.get(
        `/medical-reports/${reportId}`
    );

    return response.data;
}
