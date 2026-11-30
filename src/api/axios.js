import axios from "axios";
import { getToken, removeToken } from "../utils/auth";

const api = axios.create({
  baseURL: "https://fakestoreapi.com",
});

// Runs before EVERY request: attach the token if there is one
api.interceptors.request.use((config) => {
  const token = getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config; // must return the config, otherwise the request never leaves
});

// Runs after EVERY response
api.interceptors.response.use(
  // Success: pass the response through unchanged
  (response) => response,

  // Failure
  (error) => {
    const isLoginRequest = error.config?.url?.includes("/auth/login");

    // 401 = token is missing, expired or invalid.
    // A wrong password on the login page is also 401, so skip that case.
    if (error.response?.status === 401 && !isLoginRequest) {
      removeToken();
      sessionStorage.setItem("sessionExpired", "1"); // lets the login page explain what happened
      window.location.href = "/login"; // full reload clears everything in memory
    }

    return Promise.reject(error); // the caller's .catch() still runs
  }
);

export default api;