import { useState } from "react";
import { toolsAPI } from "../services/api";
import ToolCard from "./ToolCard";

const TaskDiscovery = () => {
  const [task, setTask] = useState("");
  const [tools, setTools] = useState([]);
  const [keywords, setKeywords] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!task.trim()) return;

    try {
      setLoading(true);
      setError("");
      setSearched(false);

      const response = await toolsAPI.findToolsByTask(task.trim());

      setTools(response.data || []);
      setKeywords(response.keywords || []);
      setSearched(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Something went wrong while communicating with Gemini. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-6 py-16">
      <div className="text-center mb-10">
        <span className="text-emerald-400 font-mono text-xs uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-950/40 border border-emerald-500/30 inline-flex items-center gap-1.5 shadow-[0_0_12px_rgba(16,185,129,0.2)]">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          AI-Powered Discovery Engine
        </span>

        <h1 className="text-4xl md:text-5xl font-black text-white mt-4 tracking-tight">
          What do you want to{" "}
          <span className="bg-gradient-to-r from-white via-emerald-200 to-emerald-400 bg-clip-text text-transparent neon-glow-text">
            accomplish?
          </span>
        </h1>

        <p className="text-zinc-400 mt-4 max-w-xl mx-auto text-sm md:text-base leading-relaxed">
          Describe your task in natural language. Gemini extracts core capabilities and matches optimal tools instantly.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
        <div className="relative group">
          <textarea
            value={task}
            onChange={(e) => setTask(e.target.value)}
            placeholder="e.g. I want to convert 2-hour video lectures into flashcards, study notes, and generate quiz questions automatically..."
            rows={3}
            className="w-full p-5 rounded-2xl bg-[#0a0d0a] border border-zinc-800 text-white placeholder-zinc-600 outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/50 resize-none transition duration-200 shadow-2xl"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !task.trim()}
          className="mt-4 w-full bg-emerald-400 hover:bg-emerald-300 disabled:opacity-50 disabled:cursor-not-allowed text-black font-extrabold py-3.5 rounded-xl transition-all duration-200 shadow-[0_0_20px_rgba(52,211,153,0.35)] hover:shadow-[0_0_30px_rgba(52,211,153,0.55)] flex items-center justify-center gap-2 cursor-pointer"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
              <span>Extracting capabilities with Gemini...</span>
            </>
          ) : (
            "Discover AI Tools →"
          )}
        </button>
      </form>

      {loading && (
        <div className="text-center mt-10">
          <p className="text-emerald-400 text-sm font-mono animate-pulse neon-glow-text">
            ⚡ Processing semantic intent and matching catalogue tools...
          </p>
        </div>
      )}

      {error && (
        <div className="mt-8 max-w-xl mx-auto p-4 rounded-xl bg-red-950/40 border border-red-500/30 text-red-400 text-sm text-center">
          {error}
        </div>
      )}

      {searched && (
        <div className="mt-14">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-zinc-800/80">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <span>Matched Tools</span>
              <span className="text-xs font-mono font-bold bg-emerald-400 text-black px-2 py-0.5 rounded-full">
                {tools.length}
              </span>
            </h2>

            {keywords.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-zinc-500 font-mono">Capabilities detected:</span>
                {keywords.map((keyword, index) => (
                  <span
                    key={`${keyword}-${index}`}
                    className="bg-emerald-950/40 text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 rounded-md text-xs font-mono shadow-[0_0_8px_rgba(16,185,129,0.15)]"
                  >
                    #{keyword}
                  </span>
                ))}
              </div>
            )}
          </div>

          {tools.length === 0 ? (
            <div className="text-center py-16 bg-[#0a0d0a] border border-zinc-800 rounded-2xl p-8">
              <p className="text-zinc-300 font-medium">
                No matching tools found for that specific query.
              </p>
              <p className="text-zinc-500 text-xs mt-1">
                Try describing your goal with different keywords or explore the full catalogue.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {tools.map((tool) => (
                <ToolCard
                  key={tool._id}
                  tool={tool}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default TaskDiscovery;
