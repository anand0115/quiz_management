import React, { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import api from "../api/axios";
import CreateQuizForm from "./CreateQuizForm";
import QuizQuestions from "./QuizQuestions";
import Users from "./Users";

export default function AdminPanel() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("quizzes");
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get quizId from URL path if present
  const pathParts = location.pathname.split('/');
  const quizzesIndex = pathParts.indexOf('quizzes');
  const selectedQuizId = quizzesIndex !== -1 && pathParts[quizzesIndex + 1] 
    ? parseInt(pathParts[quizzesIndex + 1]) 
    : null;

  const fetchQuizzes = async () => {
    try {
      setLoading(true);
      const res = await api.get("/admin/quizzes");
      // Ensure we always have an array
      const data = Array.isArray(res.data) ? res.data : [];
      setQuizzes(data);
    } catch (err) {
      setError("Failed to load quizzes");
      setQuizzes([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteQuiz = async (id) => {
    if (!window.confirm("Are you sure you want to delete this quiz?")) return;
    
    try {
      await api.delete(`/admin/quizzes/${id}`);
      setQuizzes(quizzes.filter(q => q.id !== id));
    } catch (err) {
      setError("Failed to delete quiz");
    }
  };

  useEffect(() => { 
    fetchQuizzes(); 
  }, []);

  // Show question management view
  if (selectedQuizId) {
    return <QuizQuestions quizId={selectedQuizId} onBack={() => navigate('/admin')} />;
  }

  // Show quizzes or users management view
  return (
    <div className="admin-panel">
      <h2>Admin Dashboard</h2>
      {error && <div className="error">{error}</div>}
      
      <div className="admin-tabs">
        <button 
          className={`tab-btn ${activeTab === "quizzes" ? "active" : ""}`}
          onClick={() => setActiveTab("quizzes")}
        >
          Quizzes
        </button>
        <button 
          className={`tab-btn ${activeTab === "users" ? "active" : ""}`}
          onClick={() => setActiveTab("users")}
        >
          Users
        </button>
      </div>

      {activeTab === "quizzes" ? (
        <div className="admin-content">
          <div className="create-section">
            <CreateQuizForm onQuizCreated={(newQuiz) => {
              setQuizzes([...quizzes, newQuiz]);
            }} />
          </div>

          <div className="quizzes-section">
            <h3>Your Quizzes</h3>
            {loading ? (
              <p>Loading...</p>
            ) : quizzes.length === 0 ? (
              <p>No quizzes yet. Create one to get started!</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Description</th>
                    <th>Questions</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {quizzes.map(q => (
                    <tr key={q.id}>
                      <td>{q.title}</td>
                      <td>{q.description || "-"}</td>
                      <td>{q.questions_count || 0}</td>
                      <td>
                        <button 
                          className="btn-edit"
                          onClick={() => navigate(`/admin/quizzes/${q.id}`)}
                        >
                          Manage Questions
                        </button>
                        <button className="btn-delete" onClick={() => handleDeleteQuiz(q.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      ) : (
        <Users />
      )}
    </div>
  );
}
