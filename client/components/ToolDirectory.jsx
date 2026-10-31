import { useState, useEffect } from "react";
import ToolCard from "./ToolCard";
import { toolsAPI } from "../services/api";

const ToolDirectory = () => {
  const [tools, setTools] = useState([]);
  const [allTools, setAllTools] = useState([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [pricing, setPricing] = useState("");
  const [sort, setSort] = useState("name");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTools = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {};

        if (search.trim()) params.search = search.trim();
        if (category) params.category = category;
        if (pricing) params.pricing = pricing;
        params.sort = sort;

        const response = await toolsAPI.getTools(params);
        const fetchedTools = response.data || [];

        setTools(fetchedTools);

        // Save catalogue for dropdown options
        if (!search && !category && !pricing) {
          setAllTools(fetchedTools);
        }
      } catch (err) {
        console.error("Failed to fetch tools:", err);
        setError("Unable to load tools. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchTools();
  }, [search, category, pricing, sort]);

  const categories = [...new Set(allTools.map((tool) => tool.category))].filter(Boolean).sort();

  return (
    <section className="max-w-6xl mx-auto px-6 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Explore AI Tools</h1>
        <p className="text-slate-400 text-sm mt-1">
          Browse, filter, and discover the best AI tools for your workflow
        </p>
      </div>

      {/* Search and filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <input
          type="text"
          placeholder="Search AI tools..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="p-3 rounded-xl bg-slate-900 border border-slate-700 text-white outline-none focus:border-indigo-500 text-sm placeholder-slate-500"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm outline-none focus:border-indigo-500"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={pricing}
          onChange={(e) => setPricing(e.target.value)}
          className="p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm outline-none focus:border-indigo-500"
        >
          <option value="">All Pricing</option>
          <option value="free">Free</option>
          <option value="freemium">Freemium</option>
          <option value="paid">Paid</option>
          <option value="open-source">Open Source</option>
          <option value="unknown">Unknown</option>
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm outline-none focus:border-indigo-500"
        >
          <option value="name">Name: A to Z</option>
          <option value="-name">Name: Z to A</option>
        </select>
      </div>

      <div className="flex items-center justify-between mb-6">
        <p className="text-slate-400 text-sm">
          {loading ? "Loading tools..." : `${tools.length} tools found`}
        </p>
      </div>

      {error && <p className="text-red-400 mb-6">{error}</p>}

      {!loading && !error && tools.length === 0 && (
        <div className="text-center py-16 bg-slate-900/50 border border-slate-800 rounded-2xl">
          <p className="text-slate-300 font-medium">No tools found matching your criteria</p>
          <p className="text-slate-500 text-xs mt-1">Try clearing your filters or search query</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {tools.map((tool) => (
          <ToolCard
            key={tool._id}
            tool={tool}
          />
        ))}
      </div>
    </section>
  );
};

export default ToolDirectory;
