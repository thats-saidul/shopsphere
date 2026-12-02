import { jwtDecode } from "jwt-decode";

const TOKEN_KEY = "token";

// The shop admin: FakeStore user "mor_2314" (id 2). Everyone else is a customer
const ADMINS = [{ id: 2, username: "mor_2314" }];

export const saveToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const removeToken = () => localStorage.removeItem(TOKEN_KEY);

// Reads the data inside the token: { sub: userId, user: username }
// Returns null if there is no token or it is broken
const readToken = () => {
  const token = getToken();
  if (!token) return null;

  try {
    return jwtDecode(token);
  } catch {
    return null; // an invalid token should not crash the app
  }
};

// The logged-in user's id (sub), or null
export const getUserId = () => readToken()?.sub ?? null;

// Is the logged-in user the admin?
export const isAdmin = () => {
  const data = readToken();
  if (!data) return false;

  return ADMINS.some(
    (admin) => String(admin.id) === String(data.sub) || admin.username === data.user
  );
};

// First page after login: admin → Admin Dashboard, customer → Products
export const getHomePath = () => (isAdmin() ? "/dashboard" : "/products");

// Is this user (from the users list) the admin? Used for the role badges
export const isAdminUser = (user) =>
  Boolean(user) &&
  ADMINS.some(
    (admin) =>
      String(admin.id) === String(user.id) || admin.username === user.username
  );

// A token for accounts made with "Create account".
// It has the same shape as a real one (header.payload.signature),
// so jwtDecode can read the id and username from it
export const makeLocalToken = (user) => {
  const encode = (data) =>
    btoa(JSON.stringify(data))
      .replace(/=+$/, "")
      .replace(/\+/g, "-")
      .replace(/\//g, "_");

  const header = encode({ alg: "none", typ: "JWT" });
  const payload = encode({
    sub: user.id,
    user: user.username,
    iat: Math.floor(Date.now() / 1000),
  });

  return `${header}.${payload}.local`;
};