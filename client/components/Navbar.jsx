
const Navbar = () => {
  return (
    <nav className="w-full px-8 py-4 flex items-center justify-between border-b border-slate-800">

      <div className="text-2xl font-bold text-white">
        FindMyAI<span className="text-indigo-500">.</span>
      </div>

      <div className="flex items-center gap-8 text-slate-300">

        <a href="#" className="hover:text-white transition">
          Explore
        </a>

        <a href="#" className="hover:text-white transition">
          Collections
        </a>

        <button className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-lg transition">
          Sign in
        </button>

      </div>
    </nav>
  )
}

export default Navbar
