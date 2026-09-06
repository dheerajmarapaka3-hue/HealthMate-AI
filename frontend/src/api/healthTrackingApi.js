import apiClient from "./apiClient";


export async function getMedications() {
    const response = await apiClient.get("/health-tracking/medications");
    return response.data;
}


export async function createMedication(data) {
    const response = await apiClient.post(
        "/health-tracking/medications",
        data
    );
    return response.data;
}


export async function updateMedication(id, data) {
    const response = await apiClient.put(
        `/health-tracking/medications/${id}`,
        data
    );
    return response.data;
}


export async function deleteMedication(id) {
    const response = await apiClient.delete(
        `/health-tracking/medications/${id}`
    );
    return response.data;
}


export async function getHealthMeasurements() {
    const response = await apiClient.get(
        "/health-tracking/measurements"
    );
    return response.data;
}


export async function createHealthMeasurement(data) {
    const response = await apiClient.post(
        "/health-tracking/measurements",
        data
    );
    return response.data;
}


export async function deleteHealthMeasurement(id) {
    const response = await apiClient.delete(
        `/health-tracking/measurements/${id}`
    );
    return response.data;
}
