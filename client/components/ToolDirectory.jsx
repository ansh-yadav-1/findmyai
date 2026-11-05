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

        // Save complete catalogue for dropdown options
        if (!search && !category && !pricing) {
          setAllTools(fetchedTools);
        }
      } catch {
        setError("Unable to load tools. Please check connection.");
      } finally {
        setLoading(false);
      }
    };

    fetchTools();
  }, [search, category, pricing, sort]);

  const categories = [...new Set(allTools.map((tool) => tool.category))].filter(Boolean).sort();

  return (
    <section className="max-w-6xl mx-auto px-6 py-12">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-emerald-400 font-mono text-xs uppercase tracking-widest">
            Complete Index
          </span>
          <h1 className="text-3xl md:text-4xl font-black text-white mt-1 tracking-tight">
            Explore AI Tools
          </h1>
          <p className="text-zinc-400 text-sm mt-1">
            Browse, filter, and discover verified tools across the AI ecosystem
          </p>
        </div>

        <div className="px-3 py-1 rounded-full bg-zinc-900 border border-emerald-950/60 text-xs font-mono text-emerald-400 self-start md:self-auto flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>{loading ? "Scanning..." : `${tools.length} Tools Available`}</span>
        </div>
      </div>

      {/* Search and filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <input
          type="text"
          placeholder="Search by name, capability..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="p-3 rounded-xl bg-[#0a0d0a] border border-zinc-800 text-white outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/50 text-sm placeholder-zinc-500 transition shadow-sm"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="p-3 rounded-xl bg-[#0a0d0a] border border-zinc-800 text-white text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/50 transition cursor-pointer"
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
          className="p-3 rounded-xl bg-[#0a0d0a] border border-zinc-800 text-white text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/50 transition cursor-pointer"
        >
          <option value="">All Pricing Models</option>
          <option value="free">Free</option>
          <option value="freemium">Freemium</option>
          <option value="paid">Paid</option>
          <option value="open-source">Open Source</option>
          <option value="unknown">Unknown</option>
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="p-3 rounded-xl bg-[#0a0d0a] border border-zinc-800 text-white text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/50 transition cursor-pointer"
        >
          <option value="name">Sort: A to Z</option>
          <option value="-name">Sort: Z to A</option>
        </select>
      </div>

      {error && <p className="text-red-400 mb-6 font-mono text-sm">{error}</p>}

      {!loading && !error && tools.length === 0 && (
        <div className="text-center py-20 bg-[#0a0d0a] border border-zinc-800 rounded-2xl">
          <p className="text-zinc-300 font-medium">No tools found matching your search</p>
          <p className="text-zinc-500 text-xs mt-1">Try resetting the category filter or searching for broader terms</p>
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
