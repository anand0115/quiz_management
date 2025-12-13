import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function QuizList() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const fetchQuizzes = async () => {
    try {
      setLoading(true);
      const res = await api.get("/quizzes");
      // Ensure we always have an array
      const data = Array.isArray(res.data) ? res.data : [];
      setQuizzes(data);
      setError(null);
    } catch (err) {
      setError("Failed to load quizzes");
      setQuizzes([]);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    fetchQuizzes(); 
  }, []);

  if (loading) return <div className="loading">Loading quizzes...</div>;

  return (
    <div className="quiz-list-container">
      <h2>Available Quizzes</h2>
      {error && <div className="error">{error}</div>}
      
      {quizzes.length === 0 ? (
        <p>No quizzes available at the moment.</p>
      ) : (
        <div className="quizzes-grid">
          {quizzes.map(q => (
            <div key={q.id} className="quiz-card">
              <h3>{q.title}</h3>
              <p className="quiz-description">{q.description || "No description"}</p>
              <div className="quiz-meta">
                <span className="quiz-questions">📝 {q.questions_count || 0} Questions</span>
              </div>
              <button 
                className="btn-start-quiz"
                onClick={() => navigate(`/quizzes/${q.id}`)}
              >
                Start Quiz
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
