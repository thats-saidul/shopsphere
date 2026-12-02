import { createContext, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";
import useLocalStorage from "../hooks/useLocalStorage";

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
  // null = nothing saved yet, so the users must be fetched from the API
  const [saved, setUsers] = useLocalStorage("users", null);
  const users = saved ?? []; // pages always get an array

  const [loading, setLoading] = useState(saved === null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (saved !== null) return; // data is already saved, no API call needed

    const loadUsers = async () => {
      try {
        const res = await api.get("/users");
        setUsers(res.data); // the hook saves it to localStorage too
      } catch (err) {
        setError("Could not load users. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run only once, when the provider mounts

  // ---------- ADD ----------
  const addUser = (data) => {
    const shape = toUserShape(data);
    const newUser = {
      ...shape,
      id: Math.max(0, ...users.map((u) => Number(u.id))) + 1,
    };

    setUsers([newUser, ...users]); // new user goes to the top
    api.post("/users", shape).catch(() => {}); // fake API, ignore errors
    toast.success("User added");
  };

  // ---------- UPDATE ----------
  // message: the toast text (default "User updated")
  const updateUser = (id, data, message = "User updated") => {
    const shape = toUserShape(data);

    setUsers(
      users.map((u) =>
        u.id === id
          ? {
              ...u, // keeps extra fields like avatar
              ...shape,
              // keep other nested fields (number, zipcode...) instead of losing them
              name: { ...u.name, ...shape.name },
              address: { ...u.address, ...shape.address },
            }
          : u
      )
    );
    api.put(`/users/${id}`, shape).catch(() => {});
    toast.success(message);
  };

  // ---------- AVATAR ----------
  // Saves the profile photo of one user. Pass "" to remove it
  const setAvatar = (id, avatar, message = "Profile photo updated") => {
    setUsers(users.map((u) => (u.id === id ? { ...u, avatar } : u)));
    toast.success(message);
  };

  // ---------- BLOCK / UNBLOCK ----------
  // A blocked user cannot log in (checked on the Login page)
  const toggleBlockUser = (id) => {
    const target = users.find((u) => u.id === id);
    if (!target) return;

    setUsers(users.map((u) => (u.id === id ? { ...u, blocked: !u.blocked } : u)));
    toast.success(
      target.blocked
        ? `@${target.username} unblocked`
        : `@${target.username} blocked`
    );
  };

  // ---------- DELETE ----------
  const deleteUser = (id) => {
    setUsers(users.filter((u) => u.id !== id));
    api.delete(`/users/${id}`).catch(() => {});
    toast.success("User deleted");
  };

  return (
    <UserContext.Provider
      value={{
        users,
        loading,
        error,
        addUser,
        updateUser,
        setAvatar,
        toggleBlockUser,
        deleteUser,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export const useUsers = () => useContext(UserContext);