import apiClient from "./apiClient";


export async function getMyProfile() {

    const response = await apiClient.get(

        "/users/me/profile"

    );

    return response.data;

}


export async function createMyProfile(

    profileData

) {

    const response = await apiClient.post(

        "/users/me/profile",

        profileData

    );

    return response.data;

}


export async function updateMyProfile(

    profileData

) {

    const response = await apiClient.put(

        "/users/me/profile",

        profileData

    );

    return response.data;

}