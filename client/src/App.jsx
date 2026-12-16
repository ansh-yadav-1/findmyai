import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import { useAuth } from "../context/useAuth";

import Navbar from "../components/Navbar";
import TaskDiscovery from "../components/TaskDiscovery";
import ToolDirectory from "../components/ToolDirectory";
import ToolDetail from "../components/tools/ToolDetail";
import Collections from "../components/collections/Collections";
import CollectionDetail from "../components/collections/CollectionDetail";
import SaveToCollectionModal from "../components/collections/SaveToCollectionModal";
import Login from "../components/Login";
import Signup from "../components/Signup";
import ProtectedRoute from "../components/ProtectedRoute";
import PublicOnlyRoute from "../components/PublicOnlyRoute";

const PendingSaveHandler = () => {
  const { isAuthenticated, pendingSaveTool, setPendingSaveTool } = useAuth();
  const location = useLocation();

  // Do not pop up over auth routes; wait until redirect settles on app route
  if (
    !isAuthenticated ||
    !pendingSaveTool ||
    location.pathname === "/login" ||
    location.pathname === "/signup"
  ) {
    return null;
  }

  return (
    <SaveToCollectionModal
      tool={pendingSaveTool}
      isOpen={true}
      onClose={() => setPendingSaveTool(null)}
    />
  );
};

const NotFound = () => (
  <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-6 py-16 text-center">
    <div className="bg-[#0a0d0a] border border-emerald-950/80 rounded-2xl p-10 max-w-md shadow-2xl shadow-emerald-950/30">
      <span className="text-emerald-400 font-bold text-6xl font-mono tracking-wider neon-glow-text">
        404
      </span>
      <h1 className="text-2xl font-bold text-white mt-4 mb-2">Page Not Found</h1>
      <p className="text-zinc-400 text-sm mb-6">
        The system could not locate the requested resource.
      </p>
      <Link
        to="/discover"
        className="inline-block bg-emerald-400 hover:bg-emerald-300 text-black text-sm font-bold px-6 py-2.5 rounded-xl transition shadow-[0_0_20px_rgba(52,211,153,0.35)]"
      >
        Go to Discover
      </Link>
    </div>
  </div>
);

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-[#050505] text-zinc-100 flex flex-col font-sans selection:bg-emerald-400 selection:text-black relative overflow-x-hidden">
          {/* Subtle neon ambient backdrop glow */}
          <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-emerald-500/5 blur-[120px] pointer-events-none rounded-full -z-10" />

          <Navbar />
          <PendingSaveHandler />

          <main className="flex-1">
            <Routes>
              {/* Default redirect to discover */}
              <Route path="/" element={<Navigate to="/discover" replace />} />

              {/* Public Routes */}
              <Route path="/discover" element={<TaskDiscovery />} />
              <Route path="/explore" element={<ToolDirectory />} />
              <Route path="/tools/:id" element={<ToolDetail />} />

              {/* Public-only Auth Routes */}
              <Route
                path="/login"
                element={
                  <PublicOnlyRoute>
                    <Login />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/signup"
                element={
                  <PublicOnlyRoute>
                    <Signup />
                  </PublicOnlyRoute>
                }
              />

              {/* Protected Collection Routes */}
              <Route
                path="/collections"
                element={
                  <ProtectedRoute>
                    <Collections />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/collections/:id"
                element={
                  <ProtectedRoute>
                    <CollectionDetail />
                  </ProtectedRoute>
                }
              />

              {/* 404 Catch-all */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
