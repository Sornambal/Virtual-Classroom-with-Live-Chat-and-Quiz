import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const TakeQuiz = () => {
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const { quizId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchQuiz();
  }, [quizId]);

  useEffect(() => {
    if (quiz && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && quiz && !submitted) {
      handleSubmit();
    }
  }, [timeLeft, quiz, submitted]);

  const fetchQuiz = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/quizzes/${quizId}`);
      setQuiz(response.data);
      setAnswers(new Array(response.data.questions.length).fill(null));
      setTimeLeft(response.data.timeLimit * 60); // Convert minutes to seconds
      setLoading(false);
    } catch (error) {
      alert('Failed to load quiz');
      navigate(-1);
    }
  };

  const handleAnswerChange = (questionIndex, answerIndex) => {
    const newAnswers = [...answers];
    newAnswers[questionIndex] = answerIndex;
    setAnswers(newAnswers);
  };

  const handleSubmit = async () => {
    if (submitted) return;

    setSubmitted(true);
    try {
      const response = await axios.post(`http://localhost:5000/api/quizzes/${quizId}/submit`, {
        answers
      });
      setResult(response.data);
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to submit quiz');
      setSubmitted(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) return <div>Loading quiz...</div>;

  if (!quiz) return <div>Quiz not found</div>;

  if (submitted && result) {
    return (
      <div className="quiz-result">
        <h1>Quiz Results</h1>
        <div className="result-summary">
          <h2>Score: {result.score}/{result.totalPoints}</h2>
          <h3>Percentage: {result.percentage}%</h3>
        </div>
        <button onClick={() => navigate(-1)} className="btn btn-primary">
          Back to Classroom
        </button>
      </div>
    );
  }

  return (
    <div className="take-quiz">
      <div className="quiz-header">
        <h1>{quiz.title}</h1>
        <div className="quiz-info">
          <span>Time Left: {formatTime(timeLeft)}</span>
          <span>Questions: {quiz.questions.length}</span>
        </div>
      </div>

      <div className="quiz-questions">
        {quiz.questions.map((question, qIndex) => (
          <div key={qIndex} className="question-card">
            <h3>Question {qIndex + 1}</h3>
            <p>{question.question}</p>
            <div className="options">
              {question.options.map((option, oIndex) => (
                <label key={oIndex} className="option">
                  <input
                    type="radio"
                    name={`question-${qIndex}`}
                    value={oIndex}
                    checked={answers[qIndex] === oIndex}
                    onChange={() => handleAnswerChange(qIndex, oIndex)}
                    disabled={submitted}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="quiz-actions">
        <button
          onClick={handleSubmit}
          disabled={submitted || answers.includes(null)}
          className="btn btn-primary"
        >
          {submitted ? 'Submitting...' : 'Submit Quiz'}
        </button>
      </div>
    </div>
  );
};

export default TakeQuiz;
