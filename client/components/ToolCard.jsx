import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import SaveToCollectionModal from "./collections/SaveToCollectionModal";

const ToolCard = (props) => {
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
  const { isAuthenticated, setPendingSaveTool, savedToolIds } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const toolId = tool._id || tool.id;
  const isSavedInAny = Boolean(
    props.isSaved || (toolId && savedToolIds.includes(toolId.toString()))
  );

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const handleSaveClick = (e) => {
    e.stopPropagation();

    if (!isAuthenticated) {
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

  const handleSaveSuccess = () => {
    // Global savedToolIds updates via SaveToCollectionModal
  };

  const handleRemove = async (e) => {
    e.stopPropagation();
    if (!onRemove) return;

    try {
      setRemoving(true);
      await onRemove(tool._id || tool.id);
    } catch {
      // Handled in caller
    } finally {
      setRemoving(false);
    }
  };

  const getPricingBadge = (pricing) => {
    switch (pricing?.toLowerCase()) {
      case "free":
        return "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30";
      case "freemium":
        return "bg-teal-500/10 text-teal-300 border border-teal-500/30";
      case "paid":
        return "bg-amber-500/10 text-amber-400 border border-amber-500/30";
      case "open-source":
        return "bg-lime-500/10 text-lime-400 border border-lime-500/30";
      default:
        return "bg-zinc-900 text-zinc-400 border border-zinc-800";
    }
  };


  return (
    <>
      <div className="bg-[#0a0d0a] border border-zinc-800/90 hover:border-emerald-500/50 hover:shadow-[0_0_25px_rgba(16,185,129,0.12)] transition-all duration-300 rounded-2xl p-5 flex flex-col justify-between group">
        <div>
          {/* Card Top: Logo, Name, Category and Save/Remove Actions */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              {/* Tool Logo */}
              <div className="w-10 h-10 rounded-xl bg-zinc-950 border border-zinc-800 p-1 flex items-center justify-center shrink-0 overflow-hidden shadow-inner group-hover:border-emerald-500/30 transition-colors">
                {tool.logoUrl && !logoError ? (
                  <img
                    src={tool.logoUrl}
                    alt={`${tool.name} logo`}
                    className="w-full h-full object-contain rounded-lg"
                    onError={() => setLogoError(true)}
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full bg-emerald-500/10 text-emerald-400 font-bold text-xs flex items-center justify-center rounded-lg font-mono">
                    {tool.name ? tool.name.charAt(0).toUpperCase() : "AI"}
                  </div>
                )}
              </div>

              {/* Title & Category */}
              <div className="min-w-0 flex-1">
                {toolId ? (
                  <Link
                    to={`/tools/${toolId}`}
                    className="text-white text-base font-bold group-hover:text-emerald-400 transition-colors block truncate"
                  >
                    {tool.name}
                  </Link>
                ) : (
                  <h3 className="text-white text-base font-bold block truncate">
                    {tool.name}
                  </h3>
                )}
                <span className="text-emerald-400/90 text-[10px] font-mono uppercase tracking-wider block truncate">
                  {tool.category || "AI Tool"}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleSaveClick}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
                  isSavedInAny
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
                    : "bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-800 hover:border-zinc-700"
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
                      ? "fill-emerald-400 text-emerald-400"
                      : "text-zinc-400"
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
                  className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-red-950/30 rounded-lg transition disabled:opacity-50 cursor-pointer"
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
          <p className="text-zinc-400 text-xs mt-2 line-clamp-3 leading-relaxed">
            {tool.description || "No description provided."}
          </p>
        </div>

        {/* Card Bottom: Pricing & Prominent "Visit Site" Button */}
        <div className="flex items-center justify-between gap-2 mt-5 pt-3 border-t border-zinc-800/80">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`text-[10px] font-mono px-2 py-0.5 rounded-full capitalize whitespace-nowrap ${getPricingBadge(
                tool.pricing
              )}`}
            >
              {tool.pricing || "Unknown"}
            </span>

            {toolId && (
              <Link
                to={`/tools/${toolId}`}
                className="text-xs text-zinc-500 hover:text-emerald-400 font-medium transition whitespace-nowrap"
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
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-400/10 hover:bg-emerald-400 text-emerald-400 hover:text-black border border-emerald-500/30 hover:border-emerald-400 text-xs font-semibold transition-all duration-200 shadow-sm whitespace-nowrap shrink-0"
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
