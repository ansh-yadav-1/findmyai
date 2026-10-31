
import Hero from "../components/Hero"
import Navbar from "../components/Navbar"
import ToolDirectory from "../components/ToolDirectory"
const App = () => {
  return (
    <div className="min-h-screen bg-slate-950">

      <Navbar />
      <Hero />
      <ToolDirectory />
    </div>
  )
}

export default App