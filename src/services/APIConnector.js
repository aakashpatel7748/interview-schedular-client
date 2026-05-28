import axios from "axios";
import Cookies from "js-cookie";

// Create Axios instance with base configuration
export const axiosInstance = axios.create({
    withCredentials: true, // Ensures cookies are sent with requests
});

// Function to fetch authentication and secret key
const getAuthHeaders = () => {
    const token = localStorage.getItem("token") || Cookies.get("token") ;
    const secretKey = (typeof process !== 'undefined' && process.env && process.env.NEXT_PUBLIC_MY_SECRET_KEY) || 
                      (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_MY_SECRET_KEY);

    return {
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(secretKey && { "x-secret-key": secretKey }),
    };
};


export const apiConnector = async (method, url, bodyData = null, headers = {}, params = null) => {
    try {
        const response = await axiosInstance({
            method,
            url,
            data: bodyData,
            headers: { ...headers, ...getAuthHeaders() },
            params,
        });

        return response;
    } catch (error) {
        console.error("API Error:", error.response?.data || error.message);
        return Promise.reject(error);
    }
};