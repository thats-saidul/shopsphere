import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  User,
  Lock,
  Eye,
  EyeOff,
  Mail,
  AtSign,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import { getHomePath, makeLocalToken, saveToken } from "../utils/auth";
import { createAccount, findLocalAccount } from "../utils/accounts";

// One input with an icon on the left (same look as before)
const fieldClass =
  "flex items-center gap-2 border border-line rounded-lg px-3 focus-within:border-primary";

const emptySignup = {
  firstname: "",
  lastname: "",
  username: "",
  email: "",
  password: "",
  confirm: "",
};

function Login() {
  const navigate = useNavigate();

  const [mode, setMode] = useState("signin"); // "signin" or "signup"
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [signup, setSignup] = useState(emptySignup);
  const [showPassword, setShowPassword] = useState(false); // is the password visible?
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Show a message if the user was logged out because of an expired session
  useEffect(() => {
    if (sessionStorage.getItem("sessionExpired")) {
      sessionStorage.removeItem("sessionExpired"); // show it only once
      toast.error("Your session has expired. Please log in again.");
    }
  }, []);

  const switchMode = (next) => {
    setMode(next);
    setError("");
    setShowPassword(false);
  };

  // Save the token and open the first page (admin → Admin Dashboard, customer → Products)
  const finishLogin = (token, message) => {
    saveToken(token);
    toast.success(message);
    navigate(getHomePath());
  };

  // ---------- SIGN IN ----------
  const handleSubmit = async (e) => {
    e.preventDefault(); // stop the page from reloading on submit
    setError("");

    // Blocked by the admin? (the user list is saved in localStorage)
    try {
      const savedUsers = JSON.parse(localStorage.getItem("users") || "[]");
      const isBlocked = savedUsers.some(
        (u) =>
          u.blocked &&
          u.username?.toLowerCase() === username.trim().toLowerCase()
      );
      if (isBlocked) {
        setError("This account has been blocked. Please contact support.");
        return;
      }
    } catch {
      // broken data → just continue with the normal login
    }

    setLoading(true);

    try {
      // 1. FakeStore accounts (like mor_2314)
      const res = await api.post("/auth/login", { username, password });
      finishLogin(res.data.token, "Login successful");
    } catch (err) {
      // 2. Accounts made with "Create account" on this site
      const localUser = findLocalAccount(username, password);

      if (localUser) {
        finishLogin(makeLocalToken(localUser), "Login successful");
      } else {
        setError("Incorrect username or password");
      }
    } finally {
      setLoading(false); // stop loading on both success and failure
    }
  };

  // ---------- CREATE ACCOUNT ----------
  const handleSignupChange = (e) => {
    setSignup({ ...signup, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    if (!/^[a-z0-9_.]{3,20}$/i.test(signup.username.trim())) {
      setError("Username: 3–20 letters, numbers, _ or . (no spaces).");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(signup.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (signup.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (signup.password !== signup.confirm) {
      setError("The two passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const user = await createAccount(signup);
      finishLogin(makeLocalToken(user), "Account created. Welcome!");
    } catch (err) {
      // Our own messages (username taken...) or a network problem
      setError(
        err.isAxiosError
          ? "Could not reach the server. Please try again."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  // The eye button that shows / hides the password
  const eyeButton = (
    <button
      type="button"
      onClick={() => setShowPassword((prev) => !prev)}
      aria-label={showPassword ? "Hide password" : "Show password"}
      className="text-muted hover:text-dark transition"
    >
      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark px-4 py-8">
      <div className="w-full max-w-md bg-white rounded-2xl p-8 shadow-xl">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="bg-primary p-2 rounded-lg">
            <ShoppingBag size={24} className="text-dark" />
          </div>
          <h1 className="text-2xl font-bold">ShopSphere</h1>
        </div>

        {/* Sign in / Create account tabs */}
        <div className="grid grid-cols-2 bg-page rounded-lg p-1 mb-6">
          {[
            { value: "signin", label: "Sign in" },
            { value: "signup", label: "Create account" },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => switchMode(tab.value)}
              className={`py-2 rounded-md text-sm font-semibold transition ${
                mode === tab.value
                  ? "bg-white shadow text-dark"
                  : "text-muted hover:text-dark"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {mode === "signin" ? (
          <>
            <p className="text-center text-muted mb-6">
              Sign in to your account
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Username */}
              <div className={fieldClass}>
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

              {/* Password + show/hide button */}
              <div className={fieldClass}>
                <Lock size={18} className="text-muted" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full py-3 outline-none"
                  required
                />
                {eyeButton}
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

            <p className="mt-6 text-center text-sm text-muted">
              New to ShopSphere?{" "}
              <button
                type="button"
                onClick={() => switchMode("signup")}
                className="font-semibold text-dark hover:underline"
              >
                Create an account
              </button>
            </p>
          </>
        ) : (
          <>
            <p className="text-center text-muted mb-6">
              Create your free account
            </p>

            <form onSubmit={handleSignup} className="space-y-4">
              {/* First + last name */}
              <div className="grid grid-cols-2 gap-3">
                <div className={fieldClass}>
                  <User size={18} className="text-muted shrink-0" />
                  <input
                    name="firstname"
                    placeholder="First name"
                    value={signup.firstname}
                    onChange={handleSignupChange}
                    className="w-full min-w-0 py-3 outline-none"
                    required
                  />
                </div>
                <div className={fieldClass}>
                  <input
                    name="lastname"
                    placeholder="Last name"
                    value={signup.lastname}
                    onChange={handleSignupChange}
                    className="w-full min-w-0 py-3 outline-none"
                    required
                  />
                </div>
              </div>

              {/* Username */}
              <div className={fieldClass}>
                <AtSign size={18} className="text-muted" />
                <input
                  name="username"
                  placeholder="Username"
                  value={signup.username}
                  onChange={handleSignupChange}
                  className="w-full py-3 outline-none"
                  autoComplete="username"
                  required
                />
              </div>

              {/* Email */}
              <div className={fieldClass}>
                <Mail size={18} className="text-muted" />
                <input
                  name="email"
                  type="email"
                  placeholder="Email"
                  value={signup.email}
                  onChange={handleSignupChange}
                  className="w-full py-3 outline-none"
                  required
                />
              </div>

              {/* Password */}
              <div className={fieldClass}>
                <Lock size={18} className="text-muted" />
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Password (min. 6 characters)"
                  value={signup.password}
                  onChange={handleSignupChange}
                  className="w-full py-3 outline-none"
                  autoComplete="new-password"
                  required
                />
                {eyeButton}
              </div>

              {/* Confirm password */}
              <div className={fieldClass}>
                <Lock size={18} className="text-muted" />
                <input
                  name="confirm"
                  type={showPassword ? "text" : "password"}
                  placeholder="Confirm password"
                  value={signup.confirm}
                  onChange={handleSignupChange}
                  className="w-full py-3 outline-none"
                  autoComplete="new-password"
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
                {loading ? "Creating account..." : "Create account"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-muted">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => switchMode("signin")}
                className="font-semibold text-dark hover:underline"
              >
                Sign in
              </button>
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default Login;