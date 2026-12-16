import { useState, useEffect, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { collectionsAPI } from "../../services/api";
import { useAuth } from "../../context/useAuth";
import ToolCard from "../ToolCard";

const CollectionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshSavedTools } = useAuth();

  const [collection, setCollection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Edit modal state
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const fetchCollection = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await collectionsAPI.getCollectionById(id);
      setCollection(res.data);
      setName(res.data.name);
      setDescription(res.data.description || "");
    } catch (err) {
      setError(
        err.response?.status === 404
          ? "Collection not found or access unauthorized."
          : "Failed to load collection details."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchCollection();
    }
  }, [id, fetchCollection]);

  const handleRemoveTool = async (toolId) => {
    try {
      await collectionsAPI.removeTool(id, toolId);
      setCollection((prev) => ({
        ...prev,
        tools: prev.tools.filter((t) => (t._id || t) !== toolId),
      }));
      await refreshSavedTools();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to remove tool.");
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
      const res = await collectionsAPI.updateCollection(id, {
        name: name.trim(),
        description: description.trim(),
      });
      setCollection(res.data);
      setIsEditOpen(false);
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Failed to update collection."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCollection = async () => {
    if (
      !window.confirm(
        "Are you sure you want to delete this collection? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      await collectionsAPI.deleteCollection(id);
      await refreshSavedTools();
      navigate("/collections", { replace: true });
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete collection.");
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-20 flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-400 rounded-full animate-spin"></div>
        <p className="text-zinc-500 font-mono text-xs mt-4">Loading collection dataset...</p>
      </div>
    );
  }

  if (error || !collection) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-20 text-center">
        <div className="p-8 bg-[#0a0d0a] border border-zinc-800 rounded-2xl">
          <h2 className="text-xl font-bold text-white mb-2">
            {error || "Collection Not Found"}
          </h2>
          <p className="text-zinc-400 text-sm mb-6">
            This collection may have been removed or belongs to another user account.
          </p>
          <Link
            to="/collections"
            className="inline-block bg-emerald-400 hover:bg-emerald-300 text-black text-sm font-bold px-5 py-2.5 rounded-xl transition shadow-[0_0_15px_rgba(52,211,153,0.3)]"
          >
            ← Back to My Collections
          </Link>
        </div>
      </div>
    );
  }

  const tools = collection.tools?.filter(Boolean) || [];

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      {/* Back button */}
      <Link
        to="/collections"
        className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-emerald-400 text-sm mb-6 transition font-medium"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        <span>Back to Collections</span>
      </Link>

      {/* Header Banner */}
      <div className="bg-[#0a0d0a] border border-zinc-800 rounded-3xl p-8 mb-10 shadow-2xl flex flex-col md:flex-row md:items-start justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[80px] pointer-events-none rounded-full" />

        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-xs font-mono px-2.5 py-0.5 rounded-full font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
              Personal Collection
            </span>
            <span className="text-xs font-mono text-zinc-400">
              {tools.length} {tools.length === 1 ? "tool" : "tools"} saved
            </span>
          </div>

          <h1 className="text-3xl font-black text-white tracking-tight">
            {collection.name}
          </h1>

          {collection.description && (
            <p className="text-zinc-300 text-sm mt-3 max-w-2xl leading-relaxed">
              {collection.description}
            </p>
          )}
        </div>

        {/* Collection Actions */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => {
              setName(collection.name);
              setDescription(collection.description || "");
              setFormError("");
              setIsEditOpen(true);
            }}
            className="px-4 py-2 text-xs font-semibold text-zinc-300 hover:text-white bg-zinc-900 hover:bg-zinc-800 rounded-xl transition flex items-center gap-2 border border-zinc-800 cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
            <span>Edit</span>
          </button>

          <button
            onClick={handleDeleteCollection}
            className="px-4 py-2 text-xs font-semibold text-red-400 hover:text-red-300 bg-red-950/20 hover:bg-red-950/40 rounded-xl transition flex items-center gap-2 border border-red-500/20 cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Tools Section */}
      {tools.length === 0 ? (
        <div className="text-center py-16 bg-[#0a0d0a] border border-zinc-800 rounded-3xl p-8 max-w-xl mx-auto shadow-xl">
          <div className="w-12 h-12 mx-auto rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 mb-4">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-white mb-1">
            No tools saved in this collection yet
          </h3>
          <p className="text-zinc-500 text-xs mb-6 max-w-sm mx-auto">
            Browse our catalogue or use AI Task Discovery to add tools directly to this collection.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link
              to="/explore"
              className="bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-bold px-4 py-2.5 rounded-xl transition shadow-[0_0_15px_rgba(52,211,153,0.3)]"
            >
              Explore AI Tools
            </Link>
            <Link
              to="/discover"
              className="bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs font-medium px-4 py-2.5 rounded-xl transition border border-zinc-800"
            >
              Ask AI Discovery
            </Link>
          </div>
        </div>
      ) : (
        <div>
          <div className="flex items-center justify-between mb-6 pb-3 border-b border-zinc-800/80">
            <h2 className="text-xl font-bold text-white">Saved Tools</h2>
            <Link
              to="/explore"
              className="text-xs text-emerald-400 hover:text-emerald-300 font-mono flex items-center gap-1"
            >
              <span>+ Add tools from catalogue</span>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {tools.map((tool) => (
              <ToolCard
                key={tool._id}
                tool={tool}
                isSaved={true}
                onRemove={handleRemoveTool}
              />
            ))}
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

export default CollectionDetail;
