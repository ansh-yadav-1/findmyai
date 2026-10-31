import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";

import Navbar from "../components/Navbar";
import TaskDiscovery from "../components/TaskDiscovery";
import ToolDirectory from "../components/ToolDirectory";
import ToolDetail from "../components/tools/ToolDetail";
import Collections from "../components/collections/Collections";
import CollectionDetail from "../components/collections/CollectionDetail";
import Login from "../components/Login";
import Signup from "../components/Signup";
import ProtectedRoute from "../components/ProtectedRoute";
import PublicOnlyRoute from "../components/PublicOnlyRoute";

const NotFound = () => (
  <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-6 py-16 text-center">
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 max-w-md shadow-xl">
      <span className="text-indigo-400 font-bold text-5xl">404</span>
      <h1 className="text-2xl font-bold text-white mt-4 mb-2">Page Not Found</h1>
      <p className="text-slate-400 text-sm mb-6">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        to="/discover"
        className="inline-block bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition shadow-lg shadow-indigo-600/20"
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
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
          <Navbar />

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
