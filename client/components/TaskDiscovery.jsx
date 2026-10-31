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
      console.error("AI discovery failed:", err);

      setError(
        err.response?.data?.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-6 py-16">
      <div className="text-center mb-10">
        <span className="text-indigo-400 font-medium text-sm">
          AI-powered discovery
        </span>

        <h1 className="text-4xl md:text-5xl font-bold text-white mt-3 tracking-tight">
          What do you want to accomplish?
        </h1>

        <p className="text-slate-400 mt-4 max-w-xl mx-auto text-sm md:text-base">
          Describe your task in natural language. Our AI extracts core capabilities and finds the best tools for you.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
        <textarea
          value={task}
          onChange={(e) => setTask(e.target.value)}
          placeholder="Example: I want to convert long lecture recordings into notes and flashcards, and generate quizzes automatically..."
          rows={3}
          className="w-full p-5 rounded-2xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 outline-none focus:border-indigo-500 resize-none transition shadow-lg"
        />

        <button
          type="submit"
          disabled={loading || !task.trim()}
          className="mt-4 w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-3.5 rounded-xl transition shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              <span>Analyzing with Gemini...</span>
            </>
          ) : (
            "Discover AI Tools →"
          )}
        </button>
      </form>

      {loading && (
        <div className="text-center mt-10">
          <p className="text-indigo-400 text-sm animate-pulse">
            Gemini is analyzing your task and matching capabilities...
          </p>
        </div>
      )}

      {error && (
        <div className="mt-8 max-w-xl mx-auto p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
          {error}
        </div>
      )}

      {searched && (
        <div className="mt-14">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <h2 className="text-2xl font-bold text-white">
              Recommended Tools ({tools.length})
            </h2>

            {keywords.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-400">Identified keywords:</span>
                {keywords.map((keyword, index) => (
                  <span
                    key={`${keyword}-${index}`}
                    className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2.5 py-0.5 rounded-full text-xs font-medium"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            )}
          </div>

          {tools.length === 0 ? (
            <div className="text-center py-12 bg-slate-900/50 border border-slate-800 rounded-2xl p-8">
              <p className="text-slate-300 font-medium">
                No matching tools found for that description
              </p>
              <p className="text-slate-500 text-xs mt-1">
                Try describing your task with different terms or explore the full catalogue in Explore.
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
