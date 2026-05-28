const API_URL = import.meta.env.VITE_API_URL;



export const authEndpoints = {
    SIGNUP_ROUTE: API_URL + "/api/auth/signup",
    GET_LOGIN_ROUTE: API_URL + "/api/auth/signin",
    LOGOUT_ROUTE: API_URL + "/api/auth/signout",
    GET_USER_ROUTE: API_URL + "/api/auth/get-user",
}

export const slotEndpoints = {
    GET_SLOTS: API_URL + "/api/slots",
    CREATE_SLOT: API_URL + "/api/slots",
    UPDATE_SLOT: API_URL + "/api/slots",
    DELETE_SLOT: API_URL + "/api/slots",
}

export const bookingEndpoints = {
    GET_BOOKINGS: API_URL + "/api/bookings",
    CREATE_BOOKING: API_URL + "/api/bookings",
    DELETE_BOOKING: API_URL + "/api/bookings",
    RESCHEDULE_BOOKING: API_URL + "/api/bookings/reschedule",
}

export const notificationEndpoints = {
    GET_NOTIFICATIONS: API_URL + "/api/notifications",
    MARK_AS_READ: API_URL + "/api/notifications",
    DELETE_NOTIFICATION: API_URL + "/api/notifications",
}