import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const CreateQuiz = () => {
  const [quizData, setQuizData] = useState({
    title: '',
    description: '',
    timeLimit: 30,
    dueDate: '',
    questions: [
      {
        question: '',
        options: ['', '', '', ''],
        correctAnswer: 0,
        points: 1
      }
    ]
  });
  const [loading, setLoading] = useState(false);
  const { classroomId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const handleQuizChange = (e) => {
    setQuizData({
      ...quizData,
      [e.target.name]: e.target.value
    });
  };

  const handleQuestionChange = (index, field, value) => {
    const updatedQuestions = [...quizData.questions];
    updatedQuestions[index][field] = value;
    setQuizData({
      ...quizData,
      questions: updatedQuestions
    });
  };

  const handleOptionChange = (questionIndex, optionIndex, value) => {
    const updatedQuestions = [...quizData.questions];
    updatedQuestions[questionIndex].options[optionIndex] = value;
    setQuizData({
      ...quizData,
      questions: updatedQuestions
    });
  };

  const addQuestion = () => {
    setQuizData({
      ...quizData,
      questions: [
        ...quizData.questions,
        {
          question: '',
          options: ['', '', '', ''],
          correctAnswer: 0,
          points: 1
        }
      ]
    });
  };

  const removeQuestion = (index) => {
    if (quizData.questions.length > 1) {
      const updatedQuestions = quizData.questions.filter((_, i) => i !== index);
      setQuizData({
        ...quizData,
        questions: updatedQuestions
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post('http://localhost:5000/api/quizzes', {
        ...quizData,
        classroom: classroomId
      });
      alert('Quiz created successfully!');
      navigate(`/classroom/${classroomId}`);
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to create quiz');
    }
    setLoading(false);
  };

  if (currentUser?.role !== 'teacher') {
    return <div>Access denied. Only teachers can create quizzes.</div>;
  }

  return (
    <div className="create-quiz">
      <h1>Create New Quiz</h1>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Quiz Title:</label>
          <input
            type="text"
            name="title"
            value={quizData.title}
            onChange={handleQuizChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Description:</label>
          <textarea
            name="description"
            value={quizData.description}
            onChange={handleQuizChange}
            rows="3"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Time Limit (minutes):</label>
            <input
              type="number"
              name="timeLimit"
              value={quizData.timeLimit}
              onChange={handleQuizChange}
              min="1"
            />
          </div>

          <div className="form-group">
            <label>Due Date:</label>
            <input
              type="datetime-local"
              name="dueDate"
              value={quizData.dueDate}
              onChange={handleQuizChange}
            />
          </div>
        </div>

        <h2>Questions</h2>
        {quizData.questions.map((question, qIndex) => (
          <div key={qIndex} className="question-block">
            <div className="question-header">
              <h3>Question {qIndex + 1}</h3>
              {quizData.questions.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeQuestion(qIndex)}
                  className="btn btn-danger"
                >
                  Remove
                </button>
              )}
            </div>

            <div className="form-group">
              <label>Question:</label>
              <input
                type="text"
                value={question.question}
                onChange={(e) => handleQuestionChange(qIndex, 'question', e.target.value)}
                required
              />
            </div>

            <div className="options-grid">
              {question.options.map((option, oIndex) => (
                <div key={oIndex} className="form-group">
                  <label>Option {oIndex + 1}:</label>
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
                    required
                  />
                </div>
              ))}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Correct Answer:</label>
                <select
                  value={question.correctAnswer}
                  onChange={(e) => handleQuestionChange(qIndex, 'correctAnswer', parseInt(e.target.value))}
                >
                  {question.options.map((_, index) => (
                    <option key={index} value={index}>
                      Option {index + 1}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Points:</label>
                <input
                  type="number"
                  value={question.points}
                  onChange={(e) => handleQuestionChange(qIndex, 'points', parseInt(e.target.value))}
                  min="1"
                />
              </div>
            </div>
          </div>
        ))}

        <button type="button" onClick={addQuestion} className="btn btn-secondary">
          Add Question
        </button>

        <div className="form-actions">
          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? 'Creating...' : 'Create Quiz'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateQuiz;
