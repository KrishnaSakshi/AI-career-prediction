import { Route, Routes, Navigate } from 'react-router'
import './App.css'
import Dashboard from './pages/DashBoard'
import Home from './pages/Home'
import Login from './pages/Login'
import Myplan from './pages/Myplan'
import Jobs from './pages/Jobs'
import Timeline from './pages/Timeline'
import Resume from './pages/Resume'
import Profile from './pages/Profile'
import AboutUs from './pages/AboutUs'
import SignUp from './pages/SignUp'
import Career_Guidance from './pages/Career_Guidance'
import Contacts from './pages/Contacts'
import { AuthProvider, useAuth } from './context/AuthContext'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div></div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signUp" element={<SignUp />} />
      <Route path="/about" element={<AboutUs />} />
      <Route path="/contact" element={<Contacts />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/myplan" element={<ProtectedRoute><Myplan /></ProtectedRoute>} />
      <Route path="/jobs" element={<ProtectedRoute><Jobs /></ProtectedRoute>} />
      <Route path="/timeline" element={<ProtectedRoute><Timeline /></ProtectedRoute>} />
      <Route path="/resume" element={<ProtectedRoute><Resume /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/career-guidance" element={<ProtectedRoute><Career_Guidance /></ProtectedRoute>} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App
