import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Ban,
  ClipboardList,
  Pencil,
  Search,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  UserCheck,
  UserPlus,
  Users as UsersIcon,
  UserX,
} from "lucide-react";
import { useUsers } from "../../context/UserContext";
import { useOrders } from "../../context/OrdersContext";
import { getUserId, isAdminUser } from "../../utils/auth";
import { isPaid } from "../../utils/analytics";
import Avatar from "../../components/Avatar";
import ConfirmModal from "../../components/ConfirmModal";
import {
  FilterTabs,
  money,
  SearchInput,
  StatCard,
} from "../../components/admin/AdminUI";

function AdminCustomers() {
  const { users, loading, toggleBlockUser, deleteUser } = useUsers();
  const { allOrders } = useOrders();
  const myId = String(getUserId());

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [toDelete, setToDelete] = useState(null);

  if (loading) {
    return (
      <div className="h-96 bg-white rounded-xl border border-line animate-pulse" />
    );
  }

  // Every customer + their order numbers
  const rows = users.map((user) => {
    const orders = allOrders.filter(
      (o) => String(o.userId) === String(user.id)
    );
    const paid = orders.filter(isPaid);
    const lastDate = orders.reduce(
      (latest, o) =>
        !latest || new Date(o.date) > new Date(latest) ? o.date : latest,
      null
    );

    return {
      user,
      orderCount: orders.length,
      spent: paid.reduce((sum, o) => sum + o.total, 0),
      lastDate,
      isMe: String(user.id) === myId,
    };
  });

  const blockedCount = users.filter((u) => u.blocked).length;
  const buyers = rows.filter((r) => r.orderCount > 0).length;

  const term = search.trim().toLowerCase();
  const visible = rows
    .filter(
      ({ user }) =>
        (filter === "all" ||
          (filter === "blocked" ? user.blocked : !user.blocked)) &&
        (!term ||
          `${user.name?.firstname} ${user.name?.lastname}`
            .toLowerCase()
            .includes(term) ||
          user.username?.toLowerCase().includes(term) ||
          user.email?.toLowerCase().includes(term))
    )
    .sort((a, b) => b.spent - a.spent); // best customers first

  const handleDelete = () => {
    if (toDelete && String(toDelete.id) !== myId) deleteUser(toDelete.id);
    setToDelete(null);
  };

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={UsersIcon}
          label="Customers"
          value={users.length}
          tone="violet"
        />
        <StatCard
          icon={UserCheck}
          label="Active"
          value={users.length - blockedCount}
          tone="green"
        />
        <StatCard
          icon={UserX}
          label="Blocked"
          value={blockedCount}
          tone="red"
        />
        <StatCard
          icon={ShoppingBag}
          label="Have ordered"
          value={buyers}
          hint="At least one order"
          tone="primary"
        />
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterTabs
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "All", count: users.length },
            {
              value: "active",
              label: "Active",
              count: users.length - blockedCount,
            },
            { value: "blocked", label: "Blocked", count: blockedCount },
          ]}
        />
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search name, username or email"
            icon={Search}
          />
          <Link
            to="/users/add"
            className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-dark font-semibold text-sm px-4 py-2 rounded-lg transition"
          >
            <UserPlus size={16} />
            Add customer
          </Link>
        </div>
      </div>

      {/* Table */}
      {visible.length === 0 ? (
        <div className="bg-white rounded-xl border border-line p-10 text-center text-muted">
          No customers found.
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-line overflow-x-auto">
          <table className="w-full min-w-225 text-left text-sm">
            <thead className="bg-page text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Contact</th>
                <th className="px-4 py-3 font-medium">Orders</th>
                <th className="px-4 py-3 font-medium">Spent</th>
                <th className="px-4 py-3 font-medium">Last order</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map(({ user, orderCount, spent, lastDate, isMe }) => (
                <tr key={user.id} className="border-t border-line">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar user={user} />
                      <div className="min-w-0">
                        <p className="font-medium capitalize truncate">
                          {user.name?.firstname} {user.name?.lastname}
                          {isAdminUser(user) ? (
                            <span className="ml-2 inline-flex items-center gap-1 align-middle text-xs font-semibold bg-dark text-primary px-2 py-0.5 rounded-full normal-case">
                              <ShieldCheck size={12} />
                              Admin
                            </span>
                          ) : (
                            <span className="ml-2 align-middle text-xs bg-page text-muted border border-line px-2 py-0.5 rounded-full normal-case">
                              User
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-muted truncate">
                          @{user.username}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <p className="truncate">{user.email}</p>
                    <p className="text-xs text-muted">
                      {user.phone} ·{" "}
                      <span className="capitalize">{user.address?.city}</span>
                    </p>
                  </td>

                  <td className="px-4 py-3 font-medium">{orderCount}</td>
                  <td className="px-4 py-3 font-semibold">{money(spent)}</td>
                  <td className="px-4 py-3 text-muted">
                    {lastDate
                      ? new Date(lastDate).toLocaleDateString("en-US", {
                          dateStyle: "medium",
                        })
                      : "—"}
                  </td>

                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        user.blocked
                          ? "bg-danger/15 text-danger"
                          : "bg-success/15 text-success"
                      }`}
                    >
                      {user.blocked ? "Blocked" : "Active"}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Link
                        to={`/dashboard/orders?customer=${user.id}`}
                        title="View orders"
                        className="p-2 border border-line hover:border-dark rounded-lg transition"
                      >
                        <ClipboardList size={16} />
                      </Link>
                      <Link
                        to={`/users/${user.id}/edit`}
                        title="Edit"
                        className="p-2 border border-line hover:border-dark rounded-lg transition"
                      >
                        <Pencil size={16} />
                      </Link>
                      <button
                        onClick={() => toggleBlockUser(user.id)}
                        disabled={isMe}
                        title={
                          isMe
                            ? "You cannot block yourself"
                            : user.blocked
                              ? "Unblock"
                              : "Block"
                        }
                        className={`p-2 border rounded-lg transition disabled:opacity-40 disabled:cursor-not-allowed ${
                          user.blocked
                            ? "border-success text-success hover:bg-success hover:text-white"
                            : "border-orange-500 text-orange-600 hover:bg-orange-500 hover:text-white"
                        }`}
                      >
                        {user.blocked ? (
                          <UserCheck size={16} />
                        ) : (
                          <Ban size={16} />
                        )}
                      </button>
                      <button
                        onClick={() => setToDelete(user)}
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
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={!!toDelete}
        title="Delete this customer?"
        message={`@${toDelete?.username} will be removed. Their old orders stay in the order list.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}

export default AdminCustomers;