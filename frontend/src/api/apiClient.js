import axios from "axios";


const apiClient = axios.create({

    baseURL: "http://127.0.0.1:8000",

    headers: {

        "Content-Type": "application/json"

    }

});


apiClient.interceptors.request.use(

    (config) => {

        const token = localStorage.getItem(

            "access_token"

        );


        if (token) {

            config.headers.Authorization =

                `Bearer ${token}`;

        }


        return config;

    },

    (error) => {

        return Promise.reject(error);

    }

);


apiClient.interceptors.response.use(

    (response) => {

        return response;

    },

    (error) => {

        if (

            error.response &&

            error.response.status === 401

        ) {

            console.warn(

                "Authentication expired or invalid."

            );


            localStorage.removeItem(

                "access_token"

            );


            window.location.href = "/";

        }


        return Promise.reject(error);

    }

);


export default apiClient;