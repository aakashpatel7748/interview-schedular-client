import axios from 'axios';
import { apiConnector } from "./APIConnector";
import { authEndpoints, bookingEndpoints, notificationEndpoints, slotEndpoints } from "./apiEndPoints";

const { SIGNUP_ROUTE, GET_LOGIN_ROUTE, LOGOUT_ROUTE, GET_USER_ROUTE } = authEndpoints;
const { GET_SLOTS, CREATE_SLOT, UPDATE_SLOT, DELETE_SLOT } = slotEndpoints;
const { GET_BOOKINGS, CREATE_BOOKING, DELETE_BOOKING, RESCHEDULE_BOOKING } = bookingEndpoints;
const { GET_NOTIFICATIONS, MARK_AS_READ, DELETE_NOTIFICATION } = notificationEndpoints;

const api = axios.create({
 withCredentials: true,
});

// Automatically inject JWT token into requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token expiry gracefully
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Optional: Redirect to login or reload page
    }
    return Promise.reject(error);
  }
);

// export const authAPI = {
//   register: async (userData) => {
//     const res = await api.post('/auth/register', userData);
//     return res.data;
//   },
//   login: async (credentials) => {
//     const res = await api.post('/auth/login', credentials);
//     return res.data;
//   },
//   getMe: async () => {
//     const res = await api.get('/auth/me');
//     return res.data;
//   }
// };

// export const slotsAPI = {
//   getAll: async (filters = {}) => {
//     const params = new URLSearchParams();
//     Object.entries(filters).forEach(([key, val]) => {
//       if (val !== undefined && val !== '') {
//         params.append(key, val);
//       }
//     });
//     const res = await api.get(`/slots?${params.toString()}`);
//     return res.data;
//   },
//   getOne: async (id) => {
//     const res = await api.get(`/slots/${id}`);
//     return res.data;
//   },
//   create: async (slotData) => {
//     const res = await api.post('/slots', slotData);
//     return res.data;
//   },
//   update: async (id, slotData) => {
//     const res = await api.put(`/slots/${id}`, slotData);
//     return res.data;
//   },
//   delete: async (id) => {
//     const res = await api.delete(`/slots/${id}`);
//     return res.data;
//   }
// };

// export const bookingsAPI = {
//   getAll: async (filters = {}) => {
//     const params = new URLSearchParams();
//     Object.entries(filters).forEach(([key, val]) => {
//       if (val !== undefined && val !== '') {
//         params.append(key, val);
//       }
//     });
//     const res = await api.get(`/bookings?${params.toString()}`);
//     return res.data;
//   },
//   getOne: async (id) => {
//     const res = await api.get(`/bookings/${id}`);
//     return res.data;
//   },
//   create: async (slotId) => {
//     const res = await api.post('/bookings', { slotId });
//     return res.data;
//   },
//   reschedule: async (bookingId, newSlotId) => {
//     const res = await api.put(`/bookings/${bookingId}/reschedule`, { newSlotId });
//     return res.data;
//   },
//   cancel: async (bookingId) => {
//     const res = await api.delete(`/bookings/${bookingId}`);
//     return res.data;
//   }
// };

// export const notificationsAPI = {
//   getAll: async () => {
//     const res = await api.get('/notifications');
//     return res.data;
//   },
//   markRead: async (id) => {
//     const res = await api.put(`/notifications/${id}/read`);
//     return res.data;
//   },
//   markAllRead: async () => {
//     const res = await api.put('/notifications/read-all');
//     return res.data;
//   }
// };

// --- ADAPTIVE HYBRID API LAYER ---
// These wrappers act as both functions (e.g. authAPI()) and objects (e.g. authAPI.signin)
// to ensure perfect backward compatibility with your custom implementation and direct page calls.

export const authAPI = Object.assign(
    () => authAPI,
    {
        getUser: async (actionType, val = {}) => {
            const res = await apiConnector("GET", `${GET_USER_ROUTE}?actionType=${actionType}`, { ...val, ActionType: actionType });
            return res.data;
        },
        signup: async (actionType, val = {}) => {
            const res = await apiConnector("POST", `${SIGNUP_ROUTE}?actionType=${actionType}`, { ...val, ActionType: actionType });
            return res.data;
        },
        signin: async (actionType, val = {}) => {
            const res = await apiConnector("POST", `${GET_LOGIN_ROUTE}?actionType=${actionType}`, { ...val, ActionType: actionType });
            return res.data;
        },
        signout: async (actionType, newRecord = {}) => {
            const res = await apiConnector("POST", `${LOGOUT_ROUTE}?actionType=${actionType}`, { ...newRecord, ActionType: actionType });
            return res.data;
        }
    }
);

export const slotsAPI = Object.assign(
    () => slotsAPI,
    {
        getAll: async (filters = {}) => {
            const res = await apiConnector("GET", GET_SLOTS, null, {}, filters);
            return res.data;
        },
        create: async (newRecord) => {
            const res = await apiConnector("POST", CREATE_SLOT, newRecord);
            return res.data;
        },
        update: async (id, updatedRecord) => {
            const res = await apiConnector("PUT", `${UPDATE_SLOT}/${id}`, updatedRecord);
            return res.data;
        },
        delete: async (id) => {
            const res = await apiConnector("DELETE", `${DELETE_SLOT}/${id}`);
            return res.data;
        }
    }
);

export const bookingsAPI = Object.assign(
    () => bookingsAPI,
    {
        getAll: async (filters = {}) => {
            const res = await apiConnector("GET", GET_BOOKINGS, null, {}, filters);
            return res.data;
        },
        create: async (arg1, arg2) => {
            let res;
            if (typeof arg1 === 'object' && arg1 !== null) {
                res = await apiConnector("POST", CREATE_BOOKING, arg1);
            } else if (typeof arg1 === 'string' && arg2) {
                res = await apiConnector("POST", `${CREATE_BOOKING}?actionType=${arg1}`, arg2);
            } else {
                res = await apiConnector("POST", CREATE_BOOKING, { slotId: arg1 });
            }
            return res.data;
        },
        delete: async (arg1, arg2) => {
            let res;
            if (typeof arg1 === 'string' && arg2) {
                res = await apiConnector("DELETE", `${DELETE_BOOKING}/${arg2}?actionType=${arg1}`);
            } else {
                res = await apiConnector("DELETE", `${DELETE_BOOKING}/${arg1}`);
            }
            return res.data;
        },
        cancel: async (bookingId) => {
            const res = await apiConnector("DELETE", `${DELETE_BOOKING}/${bookingId}`);
            return res.data;
        },
        reschedule: async (arg1, arg2, arg3) => {
            let res;
            if (typeof arg1 === 'string' && arg2 && arg3) {
                res = await apiConnector("PUT", `${RESCHEDULE_BOOKING}/${arg2}?actionType=${arg1}`, arg3);
            } else {
                res = await apiConnector("PUT", `${RESCHEDULE_BOOKING}/${arg1}`, { newSlotId: arg2 });
            }
            return res.data;
        }
    }
);

export const notificationsAPI = Object.assign(
    () => notificationsAPI,
    {
        getAll: async (arg1, arg2) => {
            let res;
            if (typeof arg1 === 'string') {
                res = await apiConnector("GET", `${GET_NOTIFICATIONS}?val=${arg2}&actionType=${arg1}`);
            } else {
                res = await apiConnector("GET", GET_NOTIFICATIONS);
            }
            return res.data;
        },
        markRead: async (id) => {
            const res = await apiConnector("PUT", `${GET_NOTIFICATIONS}/${id}/read`);
            return res.data;
        },
        markAsRead: async (arg1, arg2) => {
            let res;
            if (typeof arg1 === 'string' && arg2) {
                res = await apiConnector("PUT", `${GET_NOTIFICATIONS}/${arg2}/read?actionType=${arg1}`);
            } else {
                res = await apiConnector("PUT", `${GET_NOTIFICATIONS}/${arg1}/read`);
            }
            return res.data;
        },
        markAllRead: async () => {
            const res = await apiConnector("PUT", `${GET_NOTIFICATIONS}/read-all`);
            return res.data;
        },
        delete: async (arg1, arg2) => {
            const id = arg2 || arg1;
            const res = await apiConnector("DELETE", `${GET_NOTIFICATIONS}/${id}`);
            return res.data;
        }
    }
);

export default api;
