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
        console.error("Failed to load tool details:", err);
        setError(
          err.response?.status === 404
            ? "Tool not found."
            : "Failed to load tool details. Please try again."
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

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-16 flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
        <p className="text-slate-400 text-sm mt-4">Loading tool details...</p>
      </div>
    );
  }

  if (error || !tool) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-20 text-center">
        <div className="p-8 bg-slate-900 border border-slate-800 rounded-2xl">
          <h2 className="text-xl font-bold text-white mb-2">
            {error || "Tool Not Found"}
          </h2>
          <p className="text-slate-400 text-sm mb-6">
            The AI tool you are looking for may have been moved or does not exist.
          </p>
          <Link
            to="/explore"
            className="inline-block bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition"
          >
            ← Back to Explore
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
        className="text-slate-400 hover:text-white text-sm flex items-center gap-1.5 mb-8 transition"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        <span>Back</span>
      </button>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl">
        {/* Header section */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-slate-800">
          <div className="flex items-start gap-4">
            {/* Tool Brand Logo */}
            <div className="w-14 h-14 rounded-2xl bg-slate-800 border border-slate-700 p-2 flex items-center justify-center shrink-0 overflow-hidden shadow-md">
              {tool.logoUrl && !logoError ? (
                <img
                  src={tool.logoUrl}
                  alt={`${tool.name} logo`}
                  className="w-full h-full object-contain rounded-xl"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <div className="w-full h-full bg-indigo-600/20 text-indigo-400 font-bold text-xl flex items-center justify-center rounded-xl">
                  {tool.name ? tool.name.charAt(0).toUpperCase() : "AI"}
                </div>
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-3 mb-1.5">
                <span className="text-indigo-400 text-xs font-semibold uppercase tracking-wider">
                  {tool.category || "AI Tool"}
                </span>
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full font-medium capitalize ${getPricingBadge(
                    tool.pricing
                  )}`}
                >
                  {tool.pricing || "Unknown"}
                </span>
              </div>

              <h1 className="text-3xl font-extrabold text-white tracking-tight">
                {tool.name}
              </h1>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleSaveClick}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition flex items-center gap-2 ${
                isSaved
                  ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-600/30"
                  : "bg-slate-800 hover:bg-slate-700 text-white border border-slate-700"
              }`}
            >
              <svg
                className={`w-4 h-4 ${isSaved ? "fill-indigo-400 text-indigo-400" : "text-slate-300"}`}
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
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition flex items-center gap-2 shadow-lg shadow-indigo-600/20"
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
        <div className="py-6 border-b border-slate-800">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3">
            About {tool.name}
          </h2>
          <p className="text-slate-300 text-base leading-relaxed">
            {tool.description || "No description available for this tool."}
          </p>
        </div>

        {/* Key Features */}
        {tool.features && tool.features.length > 0 && (
          <div className="py-6 border-b border-slate-800">
            <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">
              Key Features
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {tool.features.map((feature, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 text-slate-300 text-sm"
                >
                  <div className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0 mt-0.5">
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
            <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3">
              Tags & Capabilities
            </h2>
            <div className="flex flex-wrap gap-2">
              {tool.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="bg-slate-800/80 text-slate-300 border border-slate-700/80 px-3 py-1 rounded-lg text-xs"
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
