import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Login from './pages/Login';
import StudentPortal from './pages/StudentPortal';
import InstructorPortal from './pages/InstructorPortal';
import AdminPortal from './pages/AdminPortal';
import Landing from './pages/Landing';
import { UserSession, Role } from './types';
import { Toaster } from 'react-hot-toast';
import { db } from './services/db'; // Updated import

export const AuthContext = React.createContext<{
  session: UserSession | null;
  login: (session: UserSession) => void;
  logout: () => void;
}>({
  session: null,
  login: () => {},
  logout: () => {},
});

const Layout = ({ children }: { children: React.ReactNode }) => {
  const { session, logout } = React.useContext(AuthContext);
  const location = useLocation();
  const isLanding = location.pathname === '/';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-purple-200">
      {!isLanding && (
        <nav className="sticky top-0 z-50 glass-panel shadow-sm px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
              C
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-800">CoursePulse</span>
          </div>
          <div className="flex items-center gap-4">
             {session && (
                 <div className="text-sm text-right hidden sm:block">
                     <p className="font-semibold text-slate-700">{session.name}</p>
                     <p className="text-xs text-slate-500 uppercase tracking-wider">{session.role}</p>
                 </div>
             )}
            {session ? (
              <button onClick={logout} className="text-sm font-medium text-slate-500 hover:text-red-600 transition-colors">
                Sign Out
              </button>
            ) : (
                <a href="#/login" className="px-5 py-2 rounded-full bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-all">
                    Login
                </a>
            )}
          </div>
        </nav>
      )}
      <main className={isLanding ? '' : 'max-w-7xl mx-auto p-6'}>
        {children}
      </main>
      <Toaster position="bottom-right" toastOptions={{
        className: 'bg-white shadow-xl text-slate-800 text-sm font-medium'
      }} />
    </div>
  );
};

const PrivateRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles: Role[] }) => {
  const { session } = React.useContext(AuthContext);
  if (!session) return <Navigate to="/login" />;
  if (!allowedRoles.includes(session.role)) return <Navigate to="/" />;
  return <>{children}</>;
};

function App() {
  const [session, setSession] = useState<UserSession | null>(null);
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    // Check if DB is ready periodically
    const checkDb = setInterval(() => {
        if (db.ready) {
            setDbReady(true);
            clearInterval(checkDb);
        }
    }, 100);
    return () => clearInterval(checkDb);
  }, []);

  const login = (data: UserSession) => setSession(data);
  const logout = () => setSession(null);

  if (!dbReady) {
      return (
          <div className="min-h-screen flex items-center justify-center bg-slate-50">
              <div className="text-center">
                  <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <h2 className="text-xl font-bold text-slate-800">Initializing Database...</h2>
                  <p className="text-slate-500">Setting up local SQLite engine.</p>
              </div>
          </div>
      );
  }

  return (
    <AuthContext.Provider value={{ session, login, logout }}>
      <HashRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/student" element={
              <PrivateRoute allowedRoles={[Role.STUDENT]}>
                <StudentPortal />
              </PrivateRoute>
            } />
            <Route path="/instructor" element={
              <PrivateRoute allowedRoles={[Role.INSTRUCTOR]}>
                <InstructorPortal />
              </PrivateRoute>
            } />
            <Route path="/admin" element={
              <PrivateRoute allowedRoles={[Role.ADMIN]}>
                <AdminPortal />
              </PrivateRoute>
            } />
          </Routes>
        </Layout>
      </HashRouter>
    </AuthContext.Provider>
  );
}

export default App;