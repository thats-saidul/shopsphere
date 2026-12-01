import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, MapPin, Pencil, Phone, Plus, Trash2 } from "lucide-react";
import { useUsers } from "../context/UserContext";
import { getUserId } from "../utils/auth";
import Avatar from "../components/Avatar";
import ConfirmModal from "../components/ConfirmModal";

// Avatar + name + @username (+ "You" badge). Used by the table and the cards
function UserIdentity({ user, isMe }) {
  return (
    // min-w-0 lets the long text shrink and truncate instead of overflowing
    <div className="flex items-center gap-3 min-w-0">
      <Avatar user={user} />
      <div className="min-w-0">
        <p className="font-medium capitalize truncate">
          {user.name?.firstname} {user.name?.lastname}
          {isMe && (
            <span className="ml-2 text-xs bg-dark text-white px-2 py-0.5 rounded-full normal-case">
              You
            </span>
          )}
        </p>
        <p className="text-muted truncate">@{user.username}</p>
      </div>
    </div>
  );
}

// Edit and Delete buttons. Used by the table and the cards
function UserActions({ user, isMe, onDelete }) {
  return (
    <div className="flex justify-end gap-2 shrink-0">
      <Link
        to={`/users/${user.id}/edit`}
        className="p-2 border border-line hover:border-dark rounded-lg transition"
        title="Edit"
      >
        <Pencil size={16} />
      </Link>
      <button
        onClick={() => onDelete(user)}
        disabled={isMe}
        title={isMe ? "You cannot delete your own account" : "Delete"}
        className="p-2 border border-danger text-danger hover:bg-danger hover:text-white rounded-lg transition disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-danger"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}

function Users() {
  const { users, loading, error, deleteUser } = useUsers();
  const myId = String(getUserId()); // the logged-in user
  const [userToDelete, setUserToDelete] = useState(null); // the user waiting for delete confirmation

  const handleConfirmDelete = () => {
    // Safety check: never delete the logged-in user, even if the button was bypassed
    if (String(userToDelete.id) === myId) {
      setUserToDelete(null);
      return;
    }

    deleteUser(userToDelete.id);
    setUserToDelete(null); // close the modal
  };

  return (
    <div>
      {/* Header: title + Add User button */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Users</h1>
          {!loading && (
            <p className="text-muted text-sm">{users.length} users</p>
          )}
        </div>

        <Link
          to="/users/add"
          className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-dark font-semibold px-4 py-2.5 rounded-lg transition"
        >
          <Plus size={18} />
          Add User
        </Link>
      </div>

      {error && <p className="text-danger">{error}</p>}

      {/* Loading */}
      {loading && (
        <div className="h-64 bg-white rounded-xl border border-line animate-pulse" />
      )}

      {/* Empty */}
      {!loading && !error && users.length === 0 && (
        <p className="text-muted">No users found.</p>
      )}

      {!loading && users.length > 0 && (
        <>
          {/* Cards: shown below 1024px (the sidebar takes 256px, so a table needs more room) */}
          <div className="grid sm:grid-cols-2 gap-4 lg:hidden">
            {users.map((user) => {
              const isMe = String(user.id) === myId;

              return (
                <div
                  key={user.id}
                  className="bg-white rounded-xl border border-line p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <UserIdentity user={user} isMe={isMe} />
                    <UserActions
                      user={user}
                      isMe={isMe}
                      onDelete={setUserToDelete}
                    />
                  </div>

                  <div className="mt-4 pt-4 border-t border-line space-y-2 text-sm">
                    <div className="flex items-center gap-2 min-w-0">
                      <Mail size={16} className="text-muted shrink-0" />
                      <span className="truncate">{user.email}</span>
                    </div>
                    <div className="flex items-center gap-2 min-w-0">
                      <Phone size={16} className="text-muted shrink-0" />
                      <span className="truncate">{user.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 min-w-0">
                      <MapPin size={16} className="text-muted shrink-0" />
                      <span className="truncate capitalize">
                        {user.address?.city}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Table: shown from 1024px up */}
          <div className="hidden lg:block bg-white rounded-xl border border-line overflow-x-auto">
            <table className="w-full min-w-180 text-left text-sm">
              <thead className="bg-page text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium">City</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => {
                  const isMe = String(user.id) === myId;

                  return (
                    <tr key={user.id} className="border-t border-line">
                      <td className="px-4 py-3">
                        <UserIdentity user={user} isMe={isMe} />
                      </td>
                      <td className="px-4 py-3">{user.email}</td>
                      <td className="px-4 py-3">{user.phone}</td>
                      <td className="px-4 py-3 capitalize">
                        {user.address?.city}
                      </td>
                      <td className="px-4 py-3">
                        <UserActions
                          user={user}
                          isMe={isMe}
                          onDelete={setUserToDelete}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Delete confirmation modal */}
      <ConfirmModal
        open={!!userToDelete}
        title="Delete this user?"
        message={`@${userToDelete?.username} will be removed.`}
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setUserToDelete(null)}
      />
    </div>
  );
}

export default Users;