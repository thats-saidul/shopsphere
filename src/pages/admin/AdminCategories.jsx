import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Check,
  ExternalLink,
  Pencil,
  Plus,
  Tags,
  Trash2,
  X,
} from "lucide-react";
import { useProducts } from "../../context/ProductContext";
import { COLORS, money } from "../../components/admin/AdminUI";

const inputClass =
  "w-full border border-line rounded-lg px-3 py-2 bg-white outline-none focus:border-primary focus:ring-2 focus:ring-primary/30";

function AdminCategories() {
  const { products, categories, addCategory, renameCategory, deleteCategory } =
    useProducts();

  const [newName, setNewName] = useState("");
  const [editing, setEditing] = useState(null); // the category being renamed
  const [editName, setEditName] = useState("");
  const [toDelete, setToDelete] = useState(null); // the category being deleted
  const [moveTo, setMoveTo] = useState("");

  // Every category + its numbers
  const rows = categories.map((name, index) => {
    const items = products.filter((p) => p.category === name);
    const avg = items.length
      ? items.reduce((sum, p) => sum + Number(p.price), 0) / items.length
      : 0;
    return {
      name,
      count: items.length,
      avg,
      color: COLORS[index % COLORS.length],
    };
  });

  const deleteRow = rows.find((r) => r.name === toDelete);
  const otherCategories = categories.filter((c) => c !== toDelete);

  const handleAdd = (e) => {
    e.preventDefault();
    if (addCategory(newName)) setNewName("");
  };

  const startEdit = (name) => {
    setEditing(name);
    setEditName(name);
  };

  const saveEdit = (e) => {
    e.preventDefault();
    if (editName.trim() === editing || renameCategory(editing, editName)) {
      setEditing(null);
    }
  };

  const openDelete = (name) => {
    setToDelete(name);
    setMoveTo(categories.find((c) => c !== name) ?? "");
  };

  const confirmDelete = () => {
    if (deleteCategory(toDelete, deleteRow?.count ? moveTo : ""))
      setToDelete(null);
  };

  return (
    <div className="space-y-6">
      {/* Add */}
      <form
        onSubmit={handleAdd}
        className="bg-white rounded-xl border border-line p-5 flex flex-col sm:flex-row sm:items-end gap-3"
      >
        <div className="flex-1">
          <label className="block text-sm font-medium mb-1">New category</label>
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="e.g. home & kitchen"
            className={inputClass}
            maxLength={40}
          />
        </div>
        <button
          type="submit"
          disabled={!newName.trim()}
          className="flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-dark font-semibold px-5 py-2.5 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus size={18} />
          Add category
        </button>
      </form>

      {/* List */}
      {rows.length === 0 ? (
        <div className="bg-white rounded-xl border border-line p-10 text-center text-muted">
          No categories yet.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {rows.map((row) => (
            <div
              key={row.name}
              className="bg-white rounded-xl border border-line p-5 flex flex-col"
              style={{ borderTop: `4px solid ${row.color}` }}
            >
              {editing === row.name ? (
                // Rename form
                <form onSubmit={saveEdit} className="flex gap-2">
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className={inputClass}
                    maxLength={40}
                    autoFocus
                  />
                  <button
                    type="submit"
                    title="Save"
                    className="p-2 bg-primary hover:bg-primary-dark text-dark rounded-lg transition"
                  >
                    <Check size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(null)}
                    title="Cancel"
                    className="p-2 border border-line hover:border-dark rounded-lg transition"
                  >
                    <X size={18} />
                  </button>
                </form>
              ) : (
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="p-2 rounded-lg shrink-0 text-dark"
                      style={{ backgroundColor: row.color }}
                    >
                      <Tags size={18} />
                    </div>
                    <h3 className="font-semibold capitalize truncate">
                      {row.name}
                    </h3>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <button
                      onClick={() => startEdit(row.name)}
                      title="Rename"
                      className="p-2 border border-line hover:border-dark rounded-lg transition"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={() => openDelete(row.name)}
                      title="Delete"
                      className="p-2 border border-danger text-danger hover:bg-danger hover:text-white rounded-lg transition"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              )}

              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="bg-page rounded-lg px-3 py-2">
                  <p className="text-xs text-muted">Products</p>
                  <p className="font-bold text-lg">{row.count}</p>
                </div>
                <div className="bg-page rounded-lg px-3 py-2">
                  <p className="text-xs text-muted">Avg. price</p>
                  <p className="font-bold text-lg">
                    {row.count ? money(row.avg) : "—"}
                  </p>
                </div>
              </div>

              {row.count > 0 && (
                <Link
                  to={`/products?category=${encodeURIComponent(row.name)}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm text-primary-dark hover:underline"
                >
                  View products
                  <ExternalLink size={14} />
                </Link>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Delete modal (with "move products to") */}
      {toDelete && (
        <div
          onClick={() => setToDelete(null)}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-xl"
          >
            <h2 className="font-semibold text-lg">
              Delete <span className="capitalize">“{toDelete}”</span>?
            </h2>

            {deleteRow?.count > 0 ? (
              otherCategories.length > 0 ? (
                <>
                  <p className="mt-1 text-sm text-muted">
                    It has {deleteRow.count} products. Move them to:
                  </p>
                  <select
                    value={moveTo}
                    onChange={(e) => setMoveTo(e.target.value)}
                    className={`${inputClass} mt-3 capitalize`}
                  >
                    {otherCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </>
              ) : (
                <p className="mt-1 text-sm text-danger">
                  This is the only category and it has products. Add another
                  category first.
                </p>
              )
            ) : (
              <p className="mt-1 text-sm text-muted">It has no products.</p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setToDelete(null)}
                className="border border-line hover:border-dark px-4 py-2 rounded-lg font-medium transition"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleteRow?.count > 0 && !moveTo}
                className="bg-danger text-white hover:opacity-90 px-4 py-2 rounded-lg font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminCategories;