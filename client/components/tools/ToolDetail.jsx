import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { toolsAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import SaveToCollectionModal from "../collections/SaveToCollectionModal";

const ToolDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, setPendingSaveTool } = useAuth();

  const [tool, setTool] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    const fetchTool = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await toolsAPI.getToolById(id);
        setTool(res.data);
      } catch (err) {
        setError(
          err.response?.status === 404
            ? "Tool not found in catalogue."
            : "Failed to load tool details."
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchTool();
    }
  }, [id]);

  const handleSaveClick = () => {
    if (!isAuthenticated) {
      setPendingSaveTool(tool);
      navigate("/login", {
        state: {
          from: { pathname: `/tools/${id}` },
          saveTool: tool,
        },
      });
      return;
    }
    setIsModalOpen(true);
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

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20 flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-400 rounded-full animate-spin"></div>
        <p className="text-zinc-500 font-mono text-xs mt-4">Retrieving tool specifications...</p>
      </div>
    );
  }

  if (error || !tool) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-20 text-center">
        <div className="p-8 bg-[#0a0d0a] border border-zinc-800 rounded-2xl">
          <h2 className="text-xl font-bold text-white mb-2">
            {error || "Tool Not Found"}
          </h2>
          <p className="text-zinc-400 text-sm mb-6">
            The AI tool record you requested does not exist or has been modified.
          </p>
          <Link
            to="/explore"
            className="inline-block bg-emerald-400 hover:bg-emerald-300 text-black text-sm font-bold px-5 py-2.5 rounded-xl transition shadow-[0_0_15px_rgba(52,211,153,0.3)]"
          >
            ← Return to Explore
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      {/* Back navigation */}
      <button
        onClick={() => navigate(-1)}
        className="text-zinc-400 hover:text-emerald-400 text-sm flex items-center gap-1.5 mb-8 transition font-medium cursor-pointer"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        <span>Back</span>
      </button>

      <div className="bg-[#0a0d0a] border border-zinc-800/90 rounded-3xl p-8 md:p-10 shadow-2xl relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[80px] pointer-events-none rounded-full" />

        {/* Header section */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-zinc-800/80">
          <div className="flex items-start gap-4">
            {/* Tool Brand Logo */}
            <div className="w-14 h-14 rounded-2xl bg-zinc-950 border border-zinc-800 p-2 flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
              {tool.logoUrl && !logoError ? (
                <img
                  src={tool.logoUrl}
                  alt={`${tool.name} logo`}
                  className="w-full h-full object-contain rounded-xl"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <div className="w-full h-full bg-emerald-500/10 text-emerald-400 font-bold text-xl flex items-center justify-center rounded-xl font-mono">
                  {tool.name ? tool.name.charAt(0).toUpperCase() : "AI"}
                </div>
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                <span className="text-emerald-400 font-mono text-[11px] font-semibold uppercase tracking-wider">
                  {tool.category || "AI Tool"}
                </span>
                <span
                  className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full capitalize ${getPricingBadge(
                    tool.pricing
                  )}`}
                >
                  {tool.pricing || "Unknown"}
                </span>
              </div>

              <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">
                {tool.name}
              </h1>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleSaveClick}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                isSaved
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-[0_0_12px_rgba(16,185,129,0.2)]"
                  : "bg-zinc-900 hover:bg-zinc-800 text-white border border-zinc-800"
              }`}
            >
              <svg
                className={`w-4 h-4 ${isSaved ? "fill-emerald-400 text-emerald-400" : "text-zinc-400"}`}
                fill={isSaved ? "currentColor" : "none"}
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
              <span>{isSaved ? "Saved" : "Save to Collection"}</span>
            </button>

            {tool.websiteUrl && (
              <a
                href={tool.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-bold px-5 py-2.5 rounded-xl transition shadow-[0_0_20px_rgba(52,211,153,0.35)] flex items-center gap-2"
              >
                <span>Visit Website</span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            )}
          </div>
        </div>

        {/* Description */}
        <div className="py-6 border-b border-zinc-800/80">
          <h2 className="text-xs font-mono font-semibold text-zinc-400 uppercase tracking-widest mb-3">
            System Overview
          </h2>
          <p className="text-zinc-300 text-base leading-relaxed">
            {tool.description || "No description available for this tool."}
          </p>
        </div>

        {/* Key Features */}
        {tool.features && tool.features.length > 0 && (
          <div className="py-6 border-b border-zinc-800/80">
            <h2 className="text-xs font-mono font-semibold text-zinc-400 uppercase tracking-widest mb-4">
              Core Capabilities
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {tool.features.map((feature, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 text-zinc-300 text-sm p-2 rounded-lg bg-zinc-950/40 border border-zinc-900"
                >
                  <div className="w-5 h-5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tags / Keywords */}
        {tool.tags && tool.tags.length > 0 && (
          <div className="pt-6">
            <h2 className="text-xs font-mono font-semibold text-zinc-400 uppercase tracking-widest mb-3">
              Tags & Taxonomies
            </h2>
            <div className="flex flex-wrap gap-2">
              {tool.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="bg-zinc-950 text-zinc-400 border border-zinc-800 px-3 py-1 rounded-lg text-xs font-mono"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Save Modal */}
      {isModalOpen && (
        <SaveToCollectionModal
          tool={tool}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSaveSuccess={() => setIsSaved(true)}
        />
      )}
    </div>
  );
};

export default ToolDetail;
