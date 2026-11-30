import { createContext, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";

const STORAGE_KEY = "users";

const UserContext = createContext();

// Converts the flat form data into the nested shape the API uses
const toUserShape = (data) => ({
  email: data.email.trim(),
  username: data.username.trim(),
  password: data.password,
  name: {
    firstname: data.firstname.trim(),
    lastname: data.lastname.trim(),
  },
  address: {
    city: data.city.trim(),
    street: data.street.trim(),
  },
  phone: data.phone.trim(),
});

export function UserProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadUsers = async () => {
      // 1. Check localStorage first
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          setUsers(JSON.parse(saved));
          setLoading(false);
          return;
        } catch {
          localStorage.removeItem(STORAGE_KEY);
        }
      }

      // 2. Otherwise fetch from the API
      try {
        const res = await api.get("/users");
        setUsers(res.data);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(res.data));
      } catch (err) {
        setError("Could not load users. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  // Updates the state and localStorage together
  const saveUsers = (list) => {
    setUsers(list);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  };

  // ---------- ADD ----------
  const addUser = (data) => {
    const shape = toUserShape(data);
    const newUser = {
      ...shape,
      id: Math.max(0, ...users.map((u) => Number(u.id))) + 1,
    };

    saveUsers([newUser, ...users]); // new user goes to the top
    api.post("/users", shape).catch(() => {}); // fake API, ignore errors
    toast.success("User added");
  };

  // ---------- UPDATE ----------
  const updateUser = (id, data) => {
    const shape = toUserShape(data);

    const updated = users.map((u) =>
      u.id === id
        ? {
            ...u,
            ...shape,
            // keep other nested fields (number, zipcode...) instead of losing them
            name: { ...u.name, ...shape.name },
            address: { ...u.address, ...shape.address },
          }
        : u
    );

    saveUsers(updated);
    api.put(`/users/${id}`, shape).catch(() => {});
    toast.success("User updated");
  };

  // ---------- DELETE ----------
  const deleteUser = (id) => {
    saveUsers(users.filter((u) => u.id !== id));
    api.delete(`/users/${id}`).catch(() => {});
    toast.success("User deleted");
  };

  return (
    <UserContext.Provider
      value={{ users, loading, error, addUser, updateUser, deleteUser }}
    >
      {children}
    </UserContext.Provider>
  );
}

export const useUsers = () => useContext(UserContext);