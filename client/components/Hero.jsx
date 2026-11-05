const Hero = () => {
  return (
    <section className="text-center py-16 px-6 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/10 blur-[100px] pointer-events-none rounded-full" />
      <span className="text-emerald-400 font-mono text-xs uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-950/40 border border-emerald-500/30">
        AI Intelligence Directory
      </span>
      <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight mt-4">
        Discover the Best <span className="text-emerald-400 neon-glow-text">AI Tools</span>
      </h1>
      <p className="text-zinc-400 max-w-xl mx-auto mt-4 text-sm sm:text-base leading-relaxed">
        Find, organize, and curate cutting-edge AI tools tailored to your daily workflow.
      </p>
    </section>
  );
};

export default Hero;
