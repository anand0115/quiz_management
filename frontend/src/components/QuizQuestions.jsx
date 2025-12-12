import React, { useState, useEffect } from 'react';
import api from '../api/axios';

export default function QuizQuestions({ quizId, onBack }) {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  
  // Form state
  const [content, setContent] = useState('');
  const [questionType, setQuestionType] = useState('mcq');
  const [options, setOptions] = useState(['', '']);
  const [correctOptionIndex, setCorrectOptionIndex] = useState(0);

  useEffect(() => {
    fetchQuestions();
  }, [quizId]);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/admin/quizzes/${quizId}`);
      setQuestions(response.data.questions || []);
    } catch (err) {
      setError('Failed to load questions');
    } finally {
      setLoading(false);
    }
  };

  const handleAddOption = () => {
    setOptions([...options, '']);
  };

  const handleRemoveOption = (index) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
      if (correctOptionIndex >= options.length - 1) {
        setCorrectOptionIndex(options.length - 2);
      }
    }
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!content.trim()) {
      setError('Question content is required');
      return;
    }

    if (questionType === 'mcq' && options.some(o => !o.trim())) {
      setError('All options must be filled');
      return;
    }

    try {
      // Create question
      const questionResponse = await api.post(`/admin/quizzes/${quizId}/questions`, {
        question: {
          content,
          question_type: questionType
        }
      });

      const questionId = questionResponse.data.id;

      // Add options if MCQ
      if (questionType === 'mcq') {
        for (let i = 0; i < options.length; i++) {
          await api.post(`/admin/quizzes/${quizId}/questions/${questionId}/options`, {
            option: {
              content: options[i],
              correct: i === correctOptionIndex
            }
          });
        }
      }

      // Reset form
      setContent('');
      setOptions(['', '']);
      setCorrectOptionIndex(0);
      setShowForm(false);

      // Refresh questions
      await fetchQuestions();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create question');
    }
  };

  const handleDeleteQuestion = async (questionId) => {
    if (!window.confirm('Delete this question?')) return;

    try {
      await api.delete(`/admin/quizzes/${quizId}/questions/${questionId}`);
      await fetchQuestions();
    } catch (err) {
      setError('Failed to delete question');
    }
  };

  return (
    <div className="quiz-questions">
      <div className="questions-header">
        <h2>Manage Questions</h2>
        <button className="btn-back" onClick={onBack}>← Back to Quizzes</button>
      </div>

      {error && <div className="error">{error}</div>}

      <button 
        className="btn-add-question"
        onClick={() => setShowForm(!showForm)}
      >
        {showForm ? '✕ Cancel' : '+ Add Question'}
      </button>

      {showForm && (
        <div className="question-form">
          <h3>Add New Question</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="content">Question:</label>
              <textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Enter your question"
                rows="3"
              />
            </div>

            <div className="form-group">
              <label htmlFor="type">Question Type:</label>
              <select
                id="type"
                value={questionType}
                onChange={(e) => setQuestionType(e.target.value)}
              >
                <option value="mcq">Multiple Choice</option>
                <option value="true_false">True/False</option>
                <option value="text">Short Answer</option>
              </select>
            </div>

            {questionType === 'mcq' && (
              <div className="options-section">
                <h4>Options</h4>
                {options.map((option, index) => (
                  <div key={index} className="option-input">
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => handleOptionChange(index, e.target.value)}
                      placeholder={`Option ${index + 1}`}
                    />
                    <label>
                      <input
                        type="radio"
                        name="correct"
                        checked={correctOptionIndex === index}
                        onChange={() => setCorrectOptionIndex(index)}
                      />
                      Correct
                    </label>
                    {options.length > 2 && (
                      <button
                        type="button"
                        className="btn-remove-option"
                        onClick={() => handleRemoveOption(index)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  className="btn-add-option"
                  onClick={handleAddOption}
                >
                  + Add Option
                </button>
              </div>
            )}

            <button type="submit" className="btn-submit">Create Question</button>
          </form>
        </div>
      )}

      <div className="questions-list">
        <h3>Questions ({questions.length})</h3>
        {loading ? (
          <p>Loading...</p>
        ) : questions.length === 0 ? (
          <p>No questions yet. Add one to get started!</p>
        ) : (
          questions.map((q, index) => (
            <div key={q.id} className="question-item">
              <div className="question-content">
                <strong>{index + 1}. {q.content}</strong>
                <p className="question-type">{q.question_type}</p>
                
                {q.options && q.options.length > 0 && (
                  <div className="question-options">
                    {q.options.map((opt) => (
                      <div key={opt.id} className={`option ${opt.correct ? 'correct' : ''}`}>
                        {opt.correct && '✓ '}
                        {opt.content}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <button
                className="btn-delete-question"
                onClick={() => handleDeleteQuestion(q.id)}
              >
                Delete
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
