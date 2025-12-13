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
  const [correctAnswer, setCorrectAnswer] = useState('true'); // For true/false questions
  const [textCorrectAnswer, setTextCorrectAnswer] = useState(''); // For short answer questions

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

    if (questionType === 'text' && !textCorrectAnswer.trim()) {
      setError('Correct answer is required for short answer questions');
      return;
    }

    try {
      // Create question
      const questionResponse = await api.post(`/admin/quizzes/${quizId}/questions`, {
        question: {
          content,
          question_type: questionType,
          correct_answer: questionType === 'true_false' ? correctAnswer : (questionType === 'text' ? textCorrectAnswer : null)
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

      // For true/false, backend already creates options based on correct_answer
      // No need to create options here

      // Reset form
      setContent('');
      setOptions(['', '']);
      setCorrectOptionIndex(0);
      setCorrectAnswer('true');
      setTextCorrectAnswer('');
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

            {questionType === 'true_false' && (
              <div className="options-section">
                <h4>Options - Mark Correct Answer</h4>
                <div className="option-input">
                  <div className="option-fixed">True</div>
                  <label>
                    <input
                      type="radio"
                      name="correct_tf"
                      value="true"
                      checked={correctAnswer === 'true'}
                      onChange={(e) => setCorrectAnswer(e.target.value)}
                    />
                    Correct
                  </label>
                </div>
                <div className="option-input">
                  <div className="option-fixed">False</div>
                  <label>
                    <input
                      type="radio"
                      name="correct_tf"
                      value="false"
                      checked={correctAnswer === 'false'}
                      onChange={(e) => setCorrectAnswer(e.target.value)}
                    />
                    Correct
                  </label>
                </div>
              </div>
            )}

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

            {questionType === 'text' && (
              <div className="options-section">
                <h4>Correct Answer</h4>
                <div className="form-group">
                  <input
                    type="text"
                    value={textCorrectAnswer}
                    onChange={(e) => setTextCorrectAnswer(e.target.value)}
                    placeholder="Enter the correct answer"
                    style={{width: '100%'}}
                  />
                  <small style={{color: '#666', marginTop: '0.5rem', display: 'block'}}>
                    This will be used to check if the user's answer is correct
                  </small>
                </div>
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
              <div className="question-header">
                <strong>{index + 1}. {q.content}</strong>
                <span className="question-type-badge">{q.question_type}</span>
              </div>
              
              <div className="question-details">
                {q.question_type === 'text' && q.correct_answer && (
                  <div className="correct-answer-display">
                    <strong>Correct Answer:</strong> {q.correct_answer}
                  </div>
                )}
                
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
              
              <div className="question-actions">
                <button
                  className="btn-delete-question"
                  onClick={() => handleDeleteQuestion(q.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
