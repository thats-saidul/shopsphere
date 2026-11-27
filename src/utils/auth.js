import { jwtDecode } from "jwt-decode";

const TOKEN_KEY = "token";

export const saveToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const removeToken = () => localStorage.removeItem(TOKEN_KEY);

// Token decode kore user id (sub) ber kore. Na pele null
export const getUserId = () => {
  const token = getToken();
  if (!token) return null;

  try {
    return jwtDecode(token).sub;
  } catch {
    return null; // token vul hole crash na kore
  }
};