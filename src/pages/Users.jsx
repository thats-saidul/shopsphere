import { useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Trash2, Plus } from "lucide-react";
import { useUsers } from "../context/UserContext";
import { getUserId } from "../utils/auth";
import ConfirmModal from "../components/ConfirmModal";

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

      {/* Table */}
      {!loading && users.length > 0 && (
        <div className="bg-white rounded-xl border border-line overflow-x-auto">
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
                // Is this row the logged-in user?
                const isMe = String(user.id) === myId;

                return (
                  <tr key={user.id} className="border-t border-line">
                    {/* Name + username */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary text-dark font-bold flex items-center justify-center uppercase shrink-0">
                          {user.name?.firstname?.[0] ?? "?"}
                        </div>
                        <div>
                          <p className="font-medium capitalize">
                            {user.name?.firstname} {user.name?.lastname}
                            {isMe && (
                              <span className="ml-2 text-xs bg-dark text-white px-2 py-0.5 rounded-full normal-case">
                                You
                              </span>
                            )}
                          </p>
                          <p className="text-muted">@{user.username}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3">{user.email}</td>
                    <td className="px-4 py-3">{user.phone}</td>
                    <td className="px-4 py-3 capitalize">
                      {user.address?.city}
                    </td>

                    {/* Edit / Delete */}
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Link
                          to={`/users/${user.id}/edit`}
                          className="p-2 border border-line hover:border-dark rounded-lg transition"
                          title="Edit"
                        >
                          <Pencil size={16} />
                        </Link>
                        <button
                          onClick={() => setUserToDelete(user)}
                          disabled={isMe}
                          title={
                            isMe ? "You cannot delete your own account" : "Delete"
                          }
                          className="p-2 border border-danger text-danger hover:bg-danger hover:text-white rounded-lg transition disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-danger"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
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