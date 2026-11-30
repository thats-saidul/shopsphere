import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingBag, User, Lock } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import { saveToken } from "../utils/auth";

function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); // stop the page from reloading on submit
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/auth/login", { username, password });
      saveToken(res.data.token); // save the token in localStorage
      toast.success("Login successful");
      navigate("/products"); // go to products after login
    } catch (err) {
      setError("Incorrect username or password");
    } finally {
      setLoading(false); // stop loading on both success and failure
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark px-4">
      <div className="w-full max-w-md bg-white rounded-2xl p-8 shadow-xl">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="bg-primary p-2 rounded-lg">
            <ShoppingBag size={24} className="text-dark" />
          </div>
          <h1 className="text-2xl font-bold">ShopSphere</h1>
        </div>

        <p className="text-center text-muted mb-6">Sign in to your account</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Username */}
          <div className="flex items-center gap-2 border border-line rounded-lg px-3 focus-within:border-primary">
            <User size={18} className="text-muted" />
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full py-3 outline-none"
              required
            />
          </div>

          {/* Password */}
          <div className="flex items-center gap-2 border border-line rounded-lg px-3 focus-within:border-primary">
            <Lock size={18} className="text-muted" />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full py-3 outline-none"
              required
            />
          </div>

          {/* Error message */}
          {error && <p className="text-danger text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-primary-dark text-dark font-semibold py-3 rounded-lg transition disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;