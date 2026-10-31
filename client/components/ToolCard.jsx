
const ToolCard = ({ name, description, category, pricing }) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-indigo-500 transition">

      <h3 className="text-white text-xl font-semibold">
        {name}
      </h3>

      <p className="text-slate-400 text-sm mt-2">
        {description}
      </p>

      <div className="flex items-center justify-between mt-5">
        <span className="text-indigo-400 text-sm">
          {category}
        </span>

        <span className="bg-slate-800 text-slate-300 text-xs px-3 py-1 rounded-full">
          {pricing}
        </span>
      </div>

    </div>
  )
}

export default ToolCard
