import api from "../api/axios";

// The same list the Users page and the Admin Dashboard use
const USERS_KEY = "users";

const readUsers = () => {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY));
  } catch {
    return null; // broken JSON → treat it as "nothing saved"
  }
};

// The saved users. The very first time nothing is saved, so load them from the API
const loadUsers = async () => {
  const saved = readUsers();
  if (Array.isArray(saved)) return saved;

  const res = await api.get("/users");
  localStorage.setItem(USERS_KEY, JSON.stringify(res.data));
  return res.data;
};

// Finds an account made with "Create account" by username + password
export const findLocalAccount = (username, password) => {
  const users = readUsers() ?? [];
  const name = username.trim().toLowerCase();

  return users.find(
    (u) =>
      u.localAccount &&
      u.username?.toLowerCase() === name &&
      u.password === password
  );
};

// data: { firstname, lastname, username, email, password }
// Returns the new user. Throws an Error with a message for the form
export const createAccount = async (data) => {
  const users = await loadUsers();
  const username = data.username.trim().toLowerCase();
  const email = data.email.trim().toLowerCase();

  if (users.some((u) => u.username?.toLowerCase() === username)) {
    throw new Error("This username is already taken.");
  }
  if (users.some((u) => u.email?.toLowerCase() === email)) {
    throw new Error("An account with this email already exists.");
  }

  const user = {
    id: Math.max(0, ...users.map((u) => Number(u.id) || 0)) + 1,
    email,
    username,
    password: data.password,
    name: {
      firstname: data.firstname.trim(),
      lastname: data.lastname.trim(),
    },
    address: { city: "", street: "" },
    phone: "",
    localAccount: true, // made on this site, not from the API
  };

  localStorage.setItem(USERS_KEY, JSON.stringify([user, ...users]));
  api.post("/users", { email, username, password: data.password }).catch(() => {}); // fake API
  return user;
};