import { useState, useEffect, useCallback } from "react";
import { collectionsAPI } from "../../services/api";

const SaveToCollectionModal = ({ tool, isOpen, onClose, onSaveSuccess }) => {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [removingId, setRemovingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  // Inline new collection form state
  const [showCreate, setShowCreate] = useState(false);
  const [newColName, setNewColName] = useState("");
  const [newColDesc, setNewColDesc] = useState("");
  const [creating, setCreating] = useState(false);

  const fetchCollections = useCallback(async () => {
    try {
      setLoading(true);
      const res = await collectionsAPI.getCollections();
      setCollections(res.data || []);
    } catch (err) {
      console.error("Failed to load collections:", err);
      setFeedback({
        type: "error",
        message: "Failed to load your collections. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      setFeedback(null);
      setShowCreate(false);
      setNewColName("");
      setNewColDesc("");
      fetchCollections();
    }
  }, [isOpen, fetchCollections]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !tool) return null;

  const isToolInCollection = (collection) => {
    if (!collection?.tools || !tool?._id) return false;
    return collection.tools.some((t) => {
      const id = typeof t === "object" ? t._id : t;
      return id?.toString() === tool._id?.toString();
    });
  };

  const handleSaveToCollection = async (collectionId) => {
    try {
      setSavingId(collectionId);
      setFeedback(null);

      const res = await collectionsAPI.addTool(collectionId, tool._id);

      setFeedback({
        type: "success",
        message: `Saved "${tool.name}" to collection!`,
      });

      // Update local state
      setCollections((prev) =>
        prev.map((c) => (c._id === collectionId ? res.data : c))
      );

      if (onSaveSuccess) {
        onSaveSuccess(collectionId, res.data);
      }
    } catch (err) {
      console.error("Failed to save tool:", err);
      setFeedback({
        type: "error",
        message:
          err.response?.data?.message ||
          "Failed to save tool to this collection.",
      });
    } finally {
      setSavingId(null);
    }
  };

  const handleRemoveFromCollection = async (collectionId) => {
    try {
      setRemovingId(collectionId);
      setFeedback(null);

      await collectionsAPI.removeTool(collectionId, tool._id);

      setFeedback({
        type: "success",
        message: `Removed "${tool.name}" from collection.`,
      });

      // Update local state
      setCollections((prev) =>
        prev.map((c) => {
          if (c._id === collectionId) {
            return {
              ...c,
              tools: c.tools.filter((t) => {
                const id = typeof t === "object" ? t._id : t;
                return id?.toString() !== tool._id?.toString();
              }),
            };
          }
          return c;
        })
      );

      if (onSaveSuccess) {
        onSaveSuccess(collectionId, null);
      }
    } catch (err) {
      console.error("Failed to remove tool:", err);
      setFeedback({
        type: "error",
        message:
          err.response?.data?.message ||
          "Failed to remove tool from collection.",
      });
    } finally {
      setRemovingId(null);
    }
  };

  const handleCreateAndSave = async (e) => {
    e.preventDefault();
    if (!newColName.trim()) {
      setFeedback({
        type: "error",
        message: "Collection name is required.",
      });
      return;
    }

    try {
      setCreating(true);
      setFeedback(null);

      // 1. Create collection
      const createRes = await collectionsAPI.createCollection({
        name: newColName.trim(),
        description: newColDesc.trim(),
      });

      const newCollection = createRes.data;

      // 2. Add tool to new collection
      const addRes = await collectionsAPI.addTool(
        newCollection._id,
        tool._id
      );

      setFeedback({
        type: "success",
        message: `Created collection "${newCollection.name}" and saved "${tool.name}"!`,
      });

      setCollections((prev) => [addRes.data, ...prev]);
      setShowCreate(false);
      setNewColName("");
      setNewColDesc("");

      if (onSaveSuccess) {
        onSaveSuccess(newCollection._id, addRes.data);
      }
    } catch (err) {
      console.error("Failed to create and save:", err);
      setFeedback({
        type: "error",
        message:
          err.response?.data?.message ||
          "Failed to create collection and save tool.",
      });
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-white">Save to Collection</h3>
            <p className="text-slate-400 text-xs mt-0.5">
              Saving <span className="text-indigo-400 font-medium">{tool.name}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
            aria-label="Close modal"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Feedback alert */}
        {feedback && (
          <div
            className={`mx-6 mt-4 p-3 rounded-xl text-sm ${
              feedback.type === "success"
                ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-300"
                : "bg-red-500/10 border border-red-500/20 text-red-400"
            }`}
          >
            {feedback.message}
          </div>
        )}

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center">
              <div className="w-8 h-8 border-3 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
              <p className="text-slate-400 text-xs mt-3">Loading your collections...</p>
            </div>
          ) : (
            <>
              {/* Existing Collections List */}
              {collections.length === 0 && !showCreate ? (
                <div className="text-center py-8">
                  <div className="w-12 h-12 mx-auto rounded-full bg-slate-800 flex items-center justify-center text-slate-400 mb-3">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                  </div>
                  <p className="text-slate-300 font-medium text-sm">
                    No collections found
                  </p>
                  <p className="text-slate-400 text-xs mt-1">
                    Create your first collection below to start organizing tools.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {collections.map((col) => {
                    const saved = isToolInCollection(col);
                    const isSavingThis = savingId === col._id;
                    const isRemovingThis = removingId === col._id;

                    return (
                      <div
                        key={col._id}
                        className={`p-3.5 rounded-xl border transition flex items-center justify-between gap-3 ${
                          saved
                            ? "bg-indigo-950/20 border-indigo-800/60"
                            : "bg-slate-950/60 border-slate-800 hover:border-slate-700"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-white text-sm truncate">
                              {col.name}
                            </span>
                            {saved && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                Saved
                              </span>
                            )}
                          </div>
                          {col.description && (
                            <p className="text-slate-400 text-xs mt-0.5 truncate">
                              {col.description}
                            </p>
                          )}
                          <p className="text-slate-500 text-[11px] mt-1">
                            {col.tools?.length || 0} {(col.tools?.length === 1 ? "tool" : "tools")}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {saved ? (
                            <button
                              type="button"
                              onClick={() => handleRemoveFromCollection(col._id)}
                              disabled={isRemovingThis}
                              className="text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 px-3 py-1.5 rounded-lg border border-red-500/20 transition disabled:opacity-50"
                            >
                              {isRemovingThis ? "Removing..." : "Remove"}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSaveToCollection(col._id)}
                              disabled={isSavingThis}
                              className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-3.5 py-1.5 rounded-lg transition disabled:opacity-50 flex items-center gap-1.5 shadow-sm"
                            >
                              {isSavingThis ? (
                                <>
                                  <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                  <span>Saving...</span>
                                </>
                              ) : (
                                <>
                                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                  </svg>
                                  <span>Save</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Inline Create Collection */}
              <div className="pt-2">
                {!showCreate ? (
                  <button
                    type="button"
                    onClick={() => setShowCreate(true)}
                    className="w-full py-2.5 px-4 rounded-xl border border-dashed border-slate-700 hover:border-indigo-500 text-slate-300 hover:text-indigo-400 text-sm font-medium transition flex items-center justify-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <span>Create New Collection</span>
                  </button>
                ) : (
                  <form
                    onSubmit={handleCreateAndSave}
                    className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                        New Collection
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowCreate(false)}
                        className="text-slate-400 hover:text-slate-200 text-xs"
                      >
                        Cancel
                      </button>
                    </div>

                    <input
                      type="text"
                      value={newColName}
                      onChange={(e) => setNewColName(e.target.value)}
                      placeholder="Collection name (e.g., Coding Assistants)"
                      maxLength={60}
                      required
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-sm outline-none focus:border-indigo-500"
                    />

                    <input
                      type="text"
                      value={newColDesc}
                      onChange={(e) => setNewColDesc(e.target.value)}
                      placeholder="Short description (optional)"
                      maxLength={250}
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-sm outline-none focus:border-indigo-500"
                    />

                    <button
                      type="submit"
                      disabled={creating || !newColName.trim()}
                      className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-medium py-2 rounded-lg transition flex items-center justify-center gap-2"
                    >
                      {creating ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          <span>Creating & Saving...</span>
                        </>
                      ) : (
                        "Create & Save Tool"
                      )}
                    </button>
                  </form>
                )}
              </div>
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-950/40 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-slate-400 hover:text-white transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default SaveToCollectionModal;
