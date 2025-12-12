import React, { useState } from "react";
import api from "../api/axios";

export default function QuizTake({ quiz, setSelectedQuiz }) {
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(null);

  const handleChange = (qId, value) => {
    setAnswers({ ...answers, [qId]: value });
  };

  const handleSubmit = async () => {
    const attemptRes = await api.post(`/quizzes/${quiz.id}/attempts`);
    const attemptId = attemptRes.data.id;

    const payload = { answers: Object.keys(answers).map(qId => ({
      question_id: qId,
      option_id: answers[qId],
      text_answer: answers[qId]
    }))};

    await api.post(`/quiz_attempts/${attemptId}/answers`, payload);
    const finishRes = await api.post(`/quiz_attempts/${attemptId}/finish`);
    setScore(finishRes.data.score);
  };

  if (score !== null) return <div>Your Score: {score} <button onClick={() => setSelectedQuiz(null)}>Back</button></div>;

  return (
    <div>
      <h2>{quiz.title}</h2>
      {quiz.questions.map(q => (
        <div key={q.id}>
          <p>{q.content}</p>
          {q.options.map(o => (
            <label key={o.id}>
              <input type="radio" name={q.id} value={o.id} onChange={e => handleChange(q.id, o.id)} /> {o.content}
            </label>
          ))}
        </div>
      ))}
      <button onClick={handleSubmit}>Submit Quiz</button>
    </div>
  );
}
