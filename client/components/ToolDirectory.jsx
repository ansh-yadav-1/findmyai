
import ToolCard from "./ToolCard";
import { useState, useEffect } from "react";
import API from "../services/api";

const ToolDirectory = () => {
  const [tools, setTools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTools = async () => {
      try {
        console.log("Fetching tools...");

        const response = await API.get("/tools");

        setTools(response.data.data);
      } catch (error) {
        console.error("Failed to fetch tools:", error);
        setError("Failed to load AI tools. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchTools();

  }, []);

  if (loading) {
    return (
      <p className="text-white text-center py-10">
        Loading tools...
      </p>
    );
  }

  if (error) {
    return (
      <p className="text-red-400 text-center py-10">
        {error}
      </p>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-6 py-16">
      <h2 className="text-3xl font-bold text-white mb-8">
        Explore AI Tools ({tools.length})
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {tools.map((tool) => (
          <ToolCard
            key={tool._id}
            name={tool.name}
            description={tool.description}
            category={tool.category}
            pricing={tool.pricing}
          />
        ))}
      </div>
    </section>
  );
};

export default ToolDirectory;
