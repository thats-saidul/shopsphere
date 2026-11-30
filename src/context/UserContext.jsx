import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";
import toast from "react-hot-toast";

const STORAGE_KEY = "users";

const UserContext = createContext();

// Form er soja (flat) data ke API er nested shape e bodlay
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
      // 1. Age localStorage e dekho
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

      // 2. Na pele API theke ano
      try {
        const res = await api.get("/users");
        setUsers(res.data);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(res.data));
      } catch (err) {
        setError("Users load kora gelo na. Abar try koro.");
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  // State ar localStorage dutoi ek sathe bodlay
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

    saveUsers([newUser, ...users]);
    api.post("/users", shape).catch(() => {});
    toast.success("User add hoyeche"); // ← notun
  };

  // ---------- UPDATE ----------
  const updateUser = (id, data) => {
    const shape = toUserShape(data);

    const updated = users.map((u) =>
      u.id === id
        ? {
            ...u,
            ...shape,
            name: { ...u.name, ...shape.name },
            address: { ...u.address, ...shape.address },
          }
        : u
    );

    saveUsers(updated);
    api.put(`/users/${id}`, shape).catch(() => {});
    toast.success("User update hoyeche"); // ← notun
  };

  // ---------- DELETE ----------
  const deleteUser = (id) => {
    saveUsers(users.filter((u) => u.id !== id));
    api.delete(`/users/${id}`).catch(() => {});
    toast.success("User delete hoyeche"); // ← notun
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