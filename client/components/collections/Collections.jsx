import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { collectionsAPI } from "../../services/api";
import { useAuth } from "../../context/useAuth";

const Collections = () => {
  const { refreshSavedTools } = useAuth();
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modal states
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingCollection, setEditingCollection] = useState(null);

  // Form states
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // Delete confirmation state
  const [deletingId, setDeletingId] = useState(null);

  const fetchCollections = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await collectionsAPI.getCollections();
      setCollections(res.data || []);
    } catch {
      setError("Failed to load your collections. Please refresh the page.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCollections();
  }, [fetchCollections]);

  const handleOpenCreate = () => {
    setName("");
    setDescription("");
    setFormError("");
    setIsCreateOpen(true);
  };

  const handleOpenEdit = (col) => {
    setEditingCollection(col);
    setName(col.name);
    setDescription(col.description || "");
    setFormError("");
    setIsEditOpen(true);
  };

  const handleCreateCollection = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError("Collection name is required.");
      return;
    }

    try {
      setSubmitting(true);
      setFormError("");
      const res = await collectionsAPI.createCollection({
        name: name.trim(),
        description: description.trim(),
      });
      setCollections((prev) => [res.data, ...prev]);
      setIsCreateOpen(false);
      setName("");
      setDescription("");
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Failed to create collection."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateCollection = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError("Collection name is required.");
      return;
    }

    try {
      setSubmitting(true);
      setFormError("");
      const res = await collectionsAPI.updateCollection(
        editingCollection._id,
        {
          name: name.trim(),
          description: description.trim(),
        }
      );
      setCollections((prev) =>
        prev.map((c) => (c._id === editingCollection._id ? res.data : c))
      );
      setIsEditOpen(false);
      setEditingCollection(null);
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Failed to update collection."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCollection = async (colId) => {
    if (!window.confirm("Are you sure you want to delete this collection? This action cannot be undone.")) {
      return;
    }

    try {
      setDeletingId(colId);
      await collectionsAPI.deleteCollection(colId);
      setCollections((prev) => prev.filter((c) => c._id !== colId));
      await refreshSavedTools();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete collection.");
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10 pb-6 border-b border-zinc-800/80">
        <div>
          <span className="text-emerald-400 font-mono text-xs uppercase tracking-widest">
            Workspace
          </span>
          <h1 className="text-3xl font-black text-white tracking-tight mt-1">
            My Collections
          </h1>
          <p className="text-zinc-400 text-sm mt-1">
            Curate custom toolsets and organize AI tools by projects and workflows
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="bg-emerald-400 hover:bg-emerald-300 text-black font-extrabold px-5 py-2.5 rounded-xl transition shadow-[0_0_20px_rgba(52,211,153,0.35)] flex items-center justify-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
          <span>New Collection</span>
        </button>
      </div>

      {error && (
        <div className="mb-8 p-4 rounded-xl bg-red-950/40 border border-red-500/30 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Loading Skeleton */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-[#0a0d0a] border border-zinc-800 rounded-2xl p-6 animate-pulse"
            >
              <div className="w-12 h-12 bg-zinc-900 rounded-xl mb-4"></div>
              <div className="h-5 bg-zinc-900 rounded w-2/3 mb-2"></div>
              <div className="h-4 bg-zinc-900 rounded w-full mb-6"></div>
              <div className="h-8 bg-zinc-900 rounded w-1/3"></div>
            </div>
          ))}
        </div>
      ) : collections.length === 0 ? (
        /* Empty State */
        <div className="text-center py-20 bg-[#0a0d0a] border border-zinc-800/90 rounded-3xl p-8 max-w-2xl mx-auto shadow-2xl">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 flex items-center justify-center mb-5 shadow-[0_0_20px_rgba(16,185,129,0.18)]">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">
            No collections created yet
          </h2>
          <p className="text-zinc-400 text-sm mb-8 max-w-md mx-auto leading-relaxed">
            Organize AI tools by project, client, or daily workflow. You can save tools directly from Explore or AI Task Discovery.
          </p>
          <button
            onClick={handleOpenCreate}
            className="bg-emerald-400 hover:bg-emerald-300 text-black font-extrabold px-6 py-3 rounded-xl transition shadow-[0_0_20px_rgba(52,211,153,0.35)] inline-flex items-center gap-2 cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Create your first collection</span>
          </button>
        </div>
      ) : (
        /* Collections Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {collections.map((col) => {
            const toolCount = col.tools?.length || 0;
            const isDeleting = deletingId === col._id;

            return (
              <div
                key={col._id}
                className="bg-[#0a0d0a] border border-zinc-800/90 hover:border-emerald-500/50 hover:shadow-[0_0_25px_rgba(16,185,129,0.14)] rounded-2xl p-6 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-zinc-950 text-emerald-400 flex items-center justify-center border border-zinc-800 group-hover:border-emerald-500/30 transition-colors">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                      </svg>
                    </div>

                    <span className="text-xs font-mono px-2.5 py-1 rounded-full font-medium bg-zinc-900 text-emerald-400 border border-emerald-950/80">
                      {toolCount} {toolCount === 1 ? "tool" : "tools"}
                    </span>
                  </div>

                  <Link
                    to={`/collections/${col._id}`}
                    className="text-xl font-bold text-white group-hover:text-emerald-400 transition-colors block truncate"
                  >
                    {col.name}
                  </Link>

                  <p className="text-zinc-400 text-xs mt-2 line-clamp-2 leading-relaxed min-h-[32px]">
                    {col.description || "No description provided."}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-zinc-800/80 flex items-center justify-between">
                  <span className="text-[11px] font-mono text-zinc-500">
                    Updated {formatDate(col.updatedAt || col.createdAt)}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEdit(col)}
                      className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-900 transition cursor-pointer"
                      title="Edit Collection"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </button>

                    <button
                      onClick={() => handleDeleteCollection(col._id)}
                      disabled={isDeleting}
                      className="p-1.5 text-zinc-400 hover:text-red-400 rounded-lg hover:bg-red-950/30 transition disabled:opacity-50 cursor-pointer"
                      title="Delete Collection"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>

                    <Link
                      to={`/collections/${col._id}`}
                      className="text-xs bg-zinc-900 hover:bg-emerald-400 text-zinc-200 hover:text-black px-3 py-1.5 rounded-lg transition font-semibold border border-zinc-800 hover:border-emerald-400"
                    >
                      View →
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Collection Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-[#0a0d0a] border border-zinc-800 rounded-2xl shadow-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-xl font-bold text-white">Create Collection</h3>
              <button
                onClick={() => setIsCreateOpen(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-red-950/40 border border-red-500/30 text-red-400 text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateCollection} className="space-y-4">
              <div>
                <label className="block text-xs font-mono font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Content Generation Pipeline"
                  maxLength={60}
                  required
                  autoFocus
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white placeholder-zinc-600 text-sm outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  Description (optional)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What is this collection used for?"
                  maxLength={250}
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white placeholder-zinc-600 text-sm outline-none focus:border-emerald-400 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 text-sm text-zinc-400 hover:text-white transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !name.trim()}
                  className="bg-emerald-400 hover:bg-emerald-300 disabled:opacity-50 text-black text-sm font-bold px-5 py-2 rounded-xl transition shadow-[0_0_15px_rgba(52,211,153,0.3)] cursor-pointer"
                >
                  {submitting ? "Creating..." : "Create Collection"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Collection Modal */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-[#0a0d0a] border border-zinc-800 rounded-2xl shadow-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-xl font-bold text-white">Edit Collection</h3>
              <button
                onClick={() => setIsEditOpen(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-red-950/40 border border-red-500/30 text-red-400 text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleUpdateCollection} className="space-y-4">
              <div>
                <label className="block text-xs font-mono font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={60}
                  required
                  autoFocus
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white placeholder-zinc-600 text-sm outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={250}
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white placeholder-zinc-600 text-sm outline-none focus:border-emerald-400 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="px-4 py-2 text-sm text-zinc-400 hover:text-white transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !name.trim()}
                  className="bg-emerald-400 hover:bg-emerald-300 disabled:opacity-50 text-black text-sm font-bold px-5 py-2 rounded-xl transition shadow-[0_0_15px_rgba(52,211,153,0.3)] cursor-pointer"
                >
                  {submitting ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Collections;
