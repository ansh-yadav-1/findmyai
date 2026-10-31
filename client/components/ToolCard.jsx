import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import SaveToCollectionModal from "./collections/SaveToCollectionModal";

const ToolCard = (props) => {
  // Support either single `tool` prop or spread individual props
  const tool = props.tool || {
    _id: props._id || props.id,
    name: props.name,
    description: props.description,
    category: props.category,
    pricing: props.pricing,
    websiteUrl: props.websiteUrl,
    logoUrl: props.logoUrl,
    tags: props.tags || [],
    features: props.features || [],
  };

  const { onRemove } = props;
  const { isAuthenticated, setPendingSaveTool } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSavedInAny, setIsSavedInAny] = useState(props.isSaved || false);
  const [removing, setRemoving] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const handleSaveClick = (e) => {
    e.stopPropagation();

    if (!isAuthenticated) {
      // Remember intended tool to save and intended page
      setPendingSaveTool(tool);
      navigate("/login", {
        state: {
          from: location,
          saveTool: tool,
        },
      });
      return;
    }

    setIsModalOpen(true);
  };

  const handleSaveSuccess = (colId, updatedCol) => {
    if (updatedCol) {
      setIsSavedInAny(true);
    }
  };

  const handleRemove = async (e) => {
    e.stopPropagation();
    if (!onRemove) return;

    try {
      setRemoving(true);
      await onRemove(tool._id || tool.id);
    } catch (err) {
      console.error("Failed to remove tool:", err);
    } finally {
      setRemoving(false);
    }
  };

  const getPricingBadge = (pricing) => {
    switch (pricing?.toLowerCase()) {
      case "free":
        return "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
      case "freemium":
        return "bg-sky-500/10 text-sky-400 border border-sky-500/20";
      case "paid":
        return "bg-amber-500/10 text-amber-400 border border-amber-500/20";
      case "open-source":
        return "bg-purple-500/10 text-purple-400 border border-purple-500/20";
      default:
        return "bg-slate-800 text-slate-400 border border-slate-700";
    }
  };

  const toolId = tool._id || tool.id;

  return (
    <>
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition flex flex-col justify-between group shadow-sm hover:shadow-md">
        <div>
          {/* Card Header: Logo, Tool Name & Category, Save/Remove Actions */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              {/* Tool Logo with Fallback Initial */}
              <div className="w-10 h-10 rounded-xl bg-slate-800/90 border border-slate-700/80 p-1 flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
                {tool.logoUrl && !logoError ? (
                  <img
                    src={tool.logoUrl}
                    alt={`${tool.name} logo`}
                    className="w-full h-full object-contain rounded-lg"
                    onError={() => setLogoError(true)}
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full bg-indigo-600/20 text-indigo-400 font-bold text-sm flex items-center justify-center rounded-lg">
                    {tool.name ? tool.name.charAt(0).toUpperCase() : "AI"}
                  </div>
                )}
              </div>

              {/* Title & Category */}
              <div className="min-w-0 flex-1">
                {toolId ? (
                  <Link
                    to={`/tools/${toolId}`}
                    className="text-white text-base font-bold group-hover:text-indigo-400 transition block truncate"
                  >
                    {tool.name}
                  </Link>
                ) : (
                  <h3 className="text-white text-base font-bold block truncate">
                    {tool.name}
                  </h3>
                )}
                <span className="text-indigo-400 text-[11px] font-semibold uppercase tracking-wider block truncate">
                  {tool.category || "AI Tool"}
                </span>
              </div>
            </div>

            {/* Actions: Save / Bookmark & Remove */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleSaveClick}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 ${
                  isSavedInAny
                    ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-600/30"
                    : "bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/60"
                }`}
                title={
                  !isAuthenticated
                    ? "Sign in to save this tool"
                    : isSavedInAny
                    ? "Saved to collections"
                    : "Save to collection"
                }
              >
                <svg
                  className={`w-3.5 h-3.5 ${
                    isSavedInAny
                      ? "fill-indigo-400 text-indigo-400"
                      : "text-slate-400"
                  }`}
                  fill={isSavedInAny ? "currentColor" : "none"}
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                  />
                </svg>
                <span>{isSavedInAny ? "Saved" : "Save"}</span>
              </button>

              {onRemove && (
                <button
                  type="button"
                  onClick={handleRemove}
                  disabled={removing}
                  className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition disabled:opacity-50"
                  title="Remove from this collection"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* Description */}
          <p className="text-slate-400 text-xs mt-2 line-clamp-3 leading-relaxed">
            {tool.description || "No description provided."}
          </p>
        </div>

        {/* Card Bottom: Pricing & Prominent "Visit Site" Button */}
        <div className="flex items-center justify-between gap-2 mt-5 pt-3 border-t border-slate-800/80">
          <div className="flex items-center gap-2">
            <span
              className={`text-xs px-2.5 py-0.5 rounded-full font-medium capitalize ${getPricingBadge(
                tool.pricing
              )}`}
            >
              {tool.pricing || "Unknown"}
            </span>

            {toolId && (
              <Link
                to={`/tools/${toolId}`}
                className="text-xs text-slate-400 hover:text-indigo-400 font-medium transition"
              >
                Details
              </Link>
            )}
          </div>

          {/* Visit Site Button using websiteUrl */}
          {tool.websiteUrl && (
            <a
              href={tool.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/15 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 hover:border-indigo-600 text-xs font-medium transition shadow-sm"
              onClick={(e) => e.stopPropagation()}
            >
              <span>Visit Site</span>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          )}
        </div>
      </div>

      {/* Save to Collection Modal */}
      {isModalOpen && (
        <SaveToCollectionModal
          tool={tool}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSaveSuccess={handleSaveSuccess}
        />
      )}
    </>
  );
};

export default ToolCard;
