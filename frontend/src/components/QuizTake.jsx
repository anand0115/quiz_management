import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function QuizTake() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(null);
  const [totalScore, setTotalScore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/quizzes/${quizId}`);
        setQuiz(res.data);
        setQuestions(res.data.questions || []);
      } catch (err) {
        console.error("Failed to fetch quiz", err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [quizId]);

  const handleChange = (qId, value) => {
    setAnswers({ ...answers, [qId]: value });
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      const attemptRes = await api.post(`/quizzes/${quizId}/attempts`);
      const attemptId = attemptRes.data.id;

      if (!attemptId) {
        throw new Error("Failed to create quiz attempt - no attempt ID returned");
      }

      const payload = { 
        answers: Object.keys(answers).map(qId => ({
          question_id: parseInt(qId),
          option_id: answers[qId],
          text_answer: answers[qId]
        }))
      };

      await api.post(`/quiz_attempts/${attemptId}/answers`, payload);
      const finishRes = await api.post(`/quiz_attempts/${attemptId}/finish`);
      
      setScore(finishRes.data.score);
      setTotalScore(finishRes.data.total_score);
      setResults(finishRes.data);
    } catch (err) {
      console.error("Failed to submit quiz", err);
      alert("Error submitting quiz: " + (err.response?.data?.message || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !quiz) {
    return <div className="loading">Loading quiz...</div>;
  }

  if (score !== null && results) {
    return (
      <div className="quiz-results">
        <div className="results-header">
          <h2>Quiz Completed!</h2>
          <p className="quiz-title">{quiz.title}</p>
        </div>
        
        <div className="score-display">
          <div className="score-box">
            <h3>Your Score</h3>
            <p className="score-value">{score} / {totalScore}</p>
            <p className="score-percentage">({Math.round((score / totalScore) * 100)}%)</p>
          </div>
        </div>

        {results.attempt_answers && results.attempt_answers.length > 0 && (
          <div className="results-detail">
            <h3>Answer Review</h3>
            {results.attempt_answers.map((answer, idx) => {
              const question = questions.find(q => q.id === answer.question_id);
              const isCorrect = answer.is_correct === true;
              
              return (
                <div key={idx} className={`answer-review ${isCorrect ? 'correct' : 'incorrect'}`}>
                  <div className="review-header">
                    <p className="question-text"><strong>Q{idx + 1}:</strong> {question?.content}</p>
                    <span className={`result-badge ${isCorrect ? 'badge-correct' : 'badge-incorrect'}`}>
                      {isCorrect ? '✓ Correct' : '✗ Incorrect'}
                    </span>
                  </div>
                  <div className="answer-details">
                    {question?.question_type === 'mcq' && (
                      <>
                        <p><strong>Your Answer:</strong> {question?.options?.find(o => o.id === answer.option_id)?.content || 'Not answered'}</p>
                        {!isCorrect && (
                          <p><strong>Correct Answer:</strong> {question?.options?.find(o => o.correct)?.content || 'N/A'}</p>
                        )}
                      </>
                    )}
                    {question?.question_type === 'true_false' && (
                      <>
                        <p><strong>Your Answer:</strong> {answer.answer}</p>
                        {!isCorrect && (
                          <p><strong>Correct Answer:</strong> {question?.correct_answer ? (question.correct_answer === 'true' ? 'True' : 'False') : (question?.options?.find(o => o.correct)?.content || 'N/A')}</p>
                        )}
                      </>
                    )}
                    {question?.question_type === 'text' && (
                      <p><strong>Your Answer:</strong> {answer.answer || 'Not answered'}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <button 
          className="btn-back-to-quizzes"
          onClick={() => navigate('/quizzes')}
        >
          Back to Quiz List
        </button>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="quiz-container">
        <p>No questions available for this quiz.</p>
        <button onClick={() => navigate('/quizzes')}>Back to Quizzes</button>
      </div>
    );
  }

  const q = questions[currentQuestion];

  return (
    <div className="quiz-container">
      <div className="quiz-header">
        <h2>{quiz.title}</h2>
        <p className="progress">Question {currentQuestion + 1} of {questions.length}</p>
      </div>

      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}></div>
      </div>

      <div className="question-container">
        <h3 className="question-text">{q.content}</h3>

        {q.question_type === 'mcq' && q.options && (
          <div className="options">
            {q.options.map(o => (
              <label key={o.id} className="option-label">
                <input 
                  type="radio" 
                  name={`question-${q.id}`} 
                  value={o.id} 
                  checked={answers[q.id] === o.id}
                  onChange={e => handleChange(q.id, parseInt(o.id))}
                /> 
                <span>{o.content}</span>
              </label>
            ))}
          </div>
        )}

        {q.question_type === 'true_false' && (
          <div className="options">
            <label className="option-label">
              <input 
                type="radio" 
                name={`question-${q.id}`} 
                value="true" 
                checked={answers[q.id] === 'true'}
                onChange={e => handleChange(q.id, 'true')}
              /> 
              <span>True</span>
            </label>
            <label className="option-label">
              <input 
                type="radio" 
                name={`question-${q.id}`} 
                value="false" 
                checked={answers[q.id] === 'false'}
                onChange={e => handleChange(q.id, 'false')}
              /> 
              <span>False</span>
            </label>
          </div>
        )}

        {q.question_type === 'text' && (
          <div className="text-answer">
            <input 
              type="text" 
              placeholder="Enter your answer"
              value={answers[q.id] || ''}
              onChange={e => handleChange(q.id, e.target.value)}
              className="text-input"
            />
          </div>
        )}
      </div>

      <div className="quiz-navigation">
        <button 
          className="btn-nav" 
          onClick={handlePrev} 
          disabled={currentQuestion === 0}
        >
          ← Previous
        </button>

        {currentQuestion === questions.length - 1 ? (
          <button 
            className="btn-submit" 
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : 'Submit Quiz'}
          </button>
        ) : (
          <button 
            className="btn-nav" 
            onClick={handleNext}
          >
            Next →
          </button>
        )}
      </div>

      <button 
        className="btn-cancel"
        onClick={() => navigate('/quizzes')}
      >
        Exit Quiz
      </button>
    </div>
  );
}
