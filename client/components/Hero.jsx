
const Hero = () => {
  return (
    <section className="px-6 py-24 text-center">

      {/* Small badge */}
      <span className="text-indigo-400 text-sm font-medium">
        Your AI discovery platform
      </span>

      {/* Main heading */}
      <h1 className="text-5xl font-bold text-white mt-5">
        Find the perfect AI tool
        <br />
        for anything.
      </h1>

      {/* Description */}
      <p className="text-slate-400 mt-5 text-lg">
        One platform. Hundreds of AI tools.
        Find exactly what you need.
      </p>

      {/* Search box */}
      <div className="max-w-2xl mx-auto mt-10">
        <input
          type="text"
          placeholder="What do you want to accomplish?"
          className="w-full p-4 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-400 outline-none focus:border-indigo-500"
        />
      </div>

      {/* Search button */}
      <button className="mt-4 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-3 rounded-xl font-medium transition">
        Discover AI tools →
      </button>

    </section>
  )
}

export default Hero
