import React, { useEffect, useState } from "react";
import api from "../api/axios";
import QuizTake from "./QuizTake";

export default function QuizList() {
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState(null);

  const fetchQuizzes = async () => {
    const res = await api.get("/quizzes");
    setQuizzes(res.data);
  };

  useEffect(() => { fetchQuizzes(); }, []);

  if (selectedQuiz) return <QuizTake quiz={selectedQuiz} setSelectedQuiz={setSelectedQuiz} />;

  return (
    <div>
      <h2>Your Quizzes</h2>
      <ul>
        {quizzes.map(q => (
          <li key={q.id}>
            {q.title} <button onClick={() => setSelectedQuiz(q)}>Take Quiz</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
