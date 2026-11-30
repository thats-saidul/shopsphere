import { jwtDecode } from "jwt-decode";

const TOKEN_KEY = "token";

export const saveToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const removeToken = () => localStorage.removeItem(TOKEN_KEY);

// Decode the token and return the user id (sub). Returns null if it fails
export const getUserId = () => {
  const token = getToken();
  if (!token) return null;

  try {
    return jwtDecode(token).sub;
  } catch {
    return null; // an invalid token should not crash the app
  }
};