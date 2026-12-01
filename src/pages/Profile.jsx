import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Camera, ClipboardList, Heart, ShoppingCart } from "lucide-react";
import toast from "react-hot-toast";
import { useUsers } from "../context/UserContext";
import { useOrders } from "../context/OrdersContext";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import { getUserId } from "../utils/auth";
import { resizeImage } from "../utils/image";
import Avatar from "../components/Avatar";
import ImageLightbox from "../components/ImageLightbox";
import PasswordInput from "../components/PasswordInput";

const inputClass =
  "w-full border border-line rounded-lg px-3 py-2.5 outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 disabled:opacity-60 disabled:cursor-not-allowed";

// The editable profile fields, rendered with a loop
const fields = [
  { name: "firstname", label: "First name", type: "text" },
  { name: "lastname", label: "Last name", type: "text" },
  { name: "email", label: "Email", type: "email" },
  { name: "phone", label: "Phone", type: "text" },
  { name: "city", label: "City", type: "text" },
  { name: "street", label: "Street", type: "text" },
];

const MIN_PASSWORD_LENGTH = 6;

// Photo upload rules
const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

// A small clickable number card (Orders, Wishlist, Cart)
function StatCard({ to, icon: Icon, label, value }) {
  return (
    <Link
      to={to}
      className="bg-white rounded-xl border border-line p-4 flex items-center gap-3 hover:border-primary transition"
    >
      <div className="p-2.5 rounded-lg bg-primary/20 text-dark dark:text-primary">
        <Icon size={20} />
      </div>
      <div>
        <p className="text-xl font-bold leading-none">{value}</p>
        <p className="text-sm text-muted mt-1">{label}</p>
      </div>
    </Link>
  );
}

// Top card: photo (click to view, change/remove) + name, username, email
function ProfileHeader({ me }) {
  const { setAvatar } = useUsers();
  const fileInputRef = useRef(null); // points to the hidden <input type="file">
  const [busy, setBusy] = useState(false);
  const [viewing, setViewing] = useState(false); // is the full picture open?

  const fullName = `${me.name?.firstname ?? ""} ${me.name?.lastname ?? ""}`.trim();

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // so choosing the same file again still triggers onChange
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("Please choose a PNG, JPG, WEBP or GIF image.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      toast.error("This image is too large. The maximum size is 5 MB.");
      return;
    }

    setBusy(true);
    try {
      // Keep the whole picture (no crop). The round avatar crops it with CSS
      const avatar = await resizeImage(file, { maxSize: 640 });
      setAvatar(me.id, avatar);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="bg-white rounded-xl border border-line p-6 flex flex-wrap items-center gap-5">
        {/* Photo + camera button */}
        <div className="relative shrink-0">
          {me.avatar ? (
            // Has a photo: click it to see the full picture
            <button
              type="button"
              onClick={() => setViewing(true)}
              aria-label="View profile photo"
              className="block rounded-full cursor-zoom-in hover:opacity-90 transition"
            >
              <Avatar user={me} className="w-20 h-20 text-3xl" />
            </button>
          ) : (
            <Avatar user={me} className="w-20 h-20 text-3xl" />
          )}

          <button
            type="button"
            onClick={() => fileInputRef.current.click()}
            disabled={busy}
            aria-label="Change profile photo"
            className="absolute -bottom-1 -right-1 p-2 rounded-full bg-dark text-white shadow-md hover:bg-dark-soft transition disabled:opacity-60"
          >
            <Camera size={14} />
          </button>

          {/* The real file input stays hidden; the buttons open it */}
          <input
            ref={fileInputRef}
            type="file"
            accept={ALLOWED_TYPES.join(",")}
            onChange={handleFile}
            className="hidden"
          />
        </div>

        {/* Name + actions */}
        <div className="min-w-0 flex-1">
          <p className="text-xl font-semibold capitalize truncate">{fullName}</p>
          <p className="text-muted">@{me.username}</p>
          <p className="text-sm text-muted truncate">{me.email}</p>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
            <button
              type="button"
              onClick={() => fileInputRef.current.click()}
              disabled={busy}
              className="font-medium text-primary-dark hover:underline disabled:opacity-60"
            >
              {busy ? "Uploading..." : me.avatar ? "Change photo" : "Upload photo"}
            </button>

            {me.avatar && (
              <button
                type="button"
                onClick={() => setAvatar(me.id, "", "Profile photo removed")}
                disabled={busy}
                className="font-medium text-danger hover:underline disabled:opacity-60"
              >
                Remove photo
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Full picture viewer */}
      <ImageLightbox
        open={viewing}
        src={me.avatar}
        alt={`${fullName}'s profile photo`}
        onClose={() => setViewing(false)}
      />
    </>
  );
}

// The two forms. Rendered only when the user exists, so `me` is always there
function ProfileForms({ me }) {
  const { updateUser } = useUsers();

  // The values saved right now (used for the initial state and to detect changes)
  const savedInfo = {
    firstname: me.name?.firstname ?? "",
    lastname: me.name?.lastname ?? "",
    email: me.email ?? "",
    phone: me.phone ?? "",
    city: me.address?.city ?? "",
    street: me.address?.street ?? "",
  };

  const [info, setInfo] = useState(savedInfo);
  const [passwords, setPasswords] = useState({
    current: "",
    next: "",
    confirm: "",
  });
  const [passwordError, setPasswordError] = useState("");

  // Is anything different from what is saved?
  const changed = fields.some(({ name }) => info[name].trim() !== savedInfo[name]);

  const handleInfoChange = (e) => {
    setInfo({ ...info, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
    setPasswordError(""); // clear the error when the user types
  };

  const saveInfo = (e) => {
    e.preventDefault();
    updateUser(
      me.id,
      { ...info, username: me.username, password: me.password },
      "Profile updated"
    );
  };

  const savePassword = (e) => {
    e.preventDefault();

    if (passwords.current !== me.password) {
      setPasswordError("Your current password is incorrect.");
      return;
    }
    if (passwords.next.length < MIN_PASSWORD_LENGTH) {
      setPasswordError(
        `The new password must be at least ${MIN_PASSWORD_LENGTH} characters.`
      );
      return;
    }
    if (passwords.next === passwords.current) {
      setPasswordError("The new password must be different from the current one.");
      return;
    }
    if (passwords.next !== passwords.confirm) {
      setPasswordError("The new passwords do not match.");
      return;
    }

    // Use the saved values (not unsaved edits) and only change the password
    updateUser(
      me.id,
      { ...savedInfo, username: me.username, password: passwords.next },
      "Password changed"
    );
    setPasswords({ current: "", next: "", confirm: "" });
  };

  return (
    <div className="grid lg:grid-cols-[1fr_360px] gap-6 items-start">
      {/* Personal information */}
      <form
        onSubmit={saveInfo}
        className="bg-white rounded-xl border border-line p-6 space-y-5"
      >
        <h2 className="font-semibold">Personal information</h2>

        <div className="grid sm:grid-cols-2 gap-5">
          {/* Username: read-only, because it is used to sign in */}
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium mb-1">Username</label>
            <input
              value={me.username}
              disabled
              className={inputClass}
              readOnly
            />
            <p className="mt-1 text-xs text-muted">
              Your username cannot be changed.
            </p>
          </div>

          {fields.map(({ name, label, type }) => (
            <div key={name}>
              <label className="block text-sm font-medium mb-1">{label}</label>
              <input
                name={name}
                type={type}
                value={info[name]}
                onChange={handleInfoChange}
                className={inputClass}
                required
              />
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={!changed}
          className="bg-primary hover:bg-primary-dark text-dark font-semibold px-6 py-2.5 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-primary"
        >
          Save changes
        </button>
      </form>

      {/* Change password */}
      <form
        onSubmit={savePassword}
        className="bg-white rounded-xl border border-line p-6 space-y-4"
      >
        <h2 className="font-semibold">Change password</h2>

        <div>
          <label className="block text-sm font-medium mb-1">
            Current password
          </label>
          <PasswordInput
            name="current"
            value={passwords.current}
            onChange={handlePasswordChange}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">New password</label>
          <PasswordInput
            name="next"
            value={passwords.next}
            onChange={handlePasswordChange}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Confirm new password
          </label>
          <PasswordInput
            name="confirm"
            value={passwords.confirm}
            onChange={handlePasswordChange}
            className={inputClass}
            required
          />
        </div>

        {passwordError && (
          <p className="text-danger text-sm">{passwordError}</p>
        )}

        <button
          type="submit"
          className="bg-dark hover:bg-dark-soft text-white font-semibold px-6 py-2.5 rounded-lg transition"
        >
          Update password
        </button>

        <p className="text-xs text-muted">
          Demo shop: the new password is saved in this browser only. Signing in
          still uses the original password.
        </p>
      </form>
    </div>
  );
}

function Profile() {
  const { users, loading } = useUsers();
  const { orders } = useOrders();
  const { ids: wishlistIds } = useWishlist();
  const { cart } = useCart();

  if (loading) {
    return (
      <div className="h-96 bg-white rounded-xl border border-line animate-pulse" />
    );
  }

  // Find the logged-in user using the id from the token
  const me = users.find((u) => String(u.id) === String(getUserId()));

  if (!me) {
    return (
      <div className="bg-white rounded-xl border border-line p-10 text-center">
        <h1 className="text-xl font-semibold">Profile not found</h1>
        <p className="mt-1 text-sm text-muted">
          Your account is not in the users list.
        </p>
        <Link
          to="/users"
          className="inline-block mt-4 bg-primary hover:bg-primary-dark text-dark font-semibold px-4 py-2 rounded-lg transition"
        >
          Go to Users
        </Link>
      </div>
    );
  }

  const cartCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">My Profile</h1>

      <ProfileHeader me={me} />

      {/* Quick numbers */}
      <div className="grid sm:grid-cols-3 gap-4 my-6">
        <StatCard
          to="/orders"
          icon={ClipboardList}
          label="Orders"
          value={orders.length}
        />
        <StatCard
          to="/wishlist"
          icon={Heart}
          label="Wishlist"
          value={wishlistIds.length}
        />
        <StatCard
          to="/cart"
          icon={ShoppingCart}
          label="Items in cart"
          value={cartCount}
        />
      </div>

      {/* key: if the user changes, the forms start fresh */}
      <ProfileForms key={me.id} me={me} />
    </div>
  );
}

export default Profile;