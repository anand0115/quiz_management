import React, { useState, useEffect } from "react";
import { Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import Login from "./components/Login";
import AdminPanel from "./components/AdminPanel";
import QuizList from "./components/QuizList";
import QuizTake from "./components/QuizTake";

// Protected Route component
function ProtectedRoute({ user, children, requiredRole }) {
  const location = useLocation();
  
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }
  
  return children;
}

// Layout component with header
function Layout({ user, onLogout, children }) {
  return (
    <div>
      <div className="header">
        <h1>Welcome, {user.email}</h1>
        <button className="logout-btn" onClick={onLogout}>Logout</button>
      </div>
      {children}
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  // Initialize user from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedToken = localStorage.getItem("token");
    
    if (storedUser && storedToken) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
      }
    }
    setLoading(false);
  }, []);

  // Redirect after login based on role
  useEffect(() => {
    if (user && location.pathname === "/login") {
      if (user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/quizzes");
      }
    }
  }, [user, location.pathname, navigate]);

  const handleLogout = async () => {
    try {
      await import("./api/axios").then(({ default: api }) => api.delete("/logout"));
    } catch (e) {
      // Ignore errors
    }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/login");
  };

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    if (userData.role === "admin") {
      navigate("/admin");
    } else {
      navigate("/quizzes");
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <Routes>
      <Route 
        path="/login" 
        element={
          user ? (
            <Navigate to={user.role === "admin" ? "/admin" : "/quizzes"} replace />
          ) : (
            <Login setUser={handleLoginSuccess} />
          )
        } 
      />
      
      <Route 
        path="/admin/*" 
        element={
          <ProtectedRoute user={user} requiredRole="admin">
            <Layout user={user} onLogout={handleLogout}>
              <AdminPanel />
            </Layout>
          </ProtectedRoute>
        } 
      />
      
      <Route 
        path="/quizzes" 
        element={
          <ProtectedRoute user={user}>
            <Layout user={user} onLogout={handleLogout}>
              <QuizList />
            </Layout>
          </ProtectedRoute>
        } 
      />
      
      <Route 
        path="/quizzes/:quizId" 
        element={
          <ProtectedRoute user={user}>
            <Layout user={user} onLogout={handleLogout}>
              <QuizTake />
            </Layout>
          </ProtectedRoute>
        } 
      />
      
      <Route 
        path="/" 
        element={
          user ? (
            <Navigate to={user.role === "admin" ? "/admin" : "/quizzes"} replace />
          ) : (
            <Navigate to="/login" replace />
          )
        } 
      />
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
