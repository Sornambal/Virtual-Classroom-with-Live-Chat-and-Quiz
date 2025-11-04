const express = require('express');
const { Quiz, QuizSubmission } = require('../models/Quiz');
const auth = require('../middleware/auth');
const router = express.Router();

// Create quiz
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, classroom, questions, timeLimit, dueDate } = req.body;
    
    const quiz = await Quiz.create({
      title,
      description,
      classroom,
      teacher: req.user.id,
      questions,
      timeLimit,
      dueDate
    });

    await quiz.populate('classroom', 'name');
    res.status(201).json(quiz);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get quizzes for classroom
router.get('/classroom/:classroomId', auth, async (req, res) => {
  try {
    const quizzes = await Quiz.find({ 
      classroom: req.params.classroomId 
    }).populate('teacher', 'name');
    
    res.json(quizzes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Submit quiz
router.post('/:id/submit', auth, async (req, res) => {
  try {
    const { answers } = req.body;
    const quiz = await Quiz.findById(req.params.id);
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    // Calculate score
    let score = 0;
    let totalPoints = 0;
    
    quiz.questions.forEach((question, index) => {
      totalPoints += question.points;
      if (answers[index] === question.correctAnswer) {
        score += question.points;
      }
    });

    const submission = await QuizSubmission.create({
      quiz: quiz._id,
      student: req.user.id,
      answers,
      score,
      totalPoints
    });

    await submission.populate('student', 'name');

    // Create notification for teacher
    const { createNotification } = require('./notifications');
    await createNotification(
      quiz.teacher,
      'quiz_graded',
      'Quiz Submitted',
      `${submission.student.name} has submitted quiz "${quiz.title}"`,
      { quizId: quiz._id, submissionId: submission._id }
    );

    res.json({
      score,
      totalPoints,
      percentage: (score / totalPoints * 100).toFixed(2)
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get quiz results
router.get('/:id/results', auth, async (req, res) => {
  try {
    const submissions = await QuizSubmission.find({
      quiz: req.params.id
    }).populate('student', 'name email');

    res.json(submissions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get quiz by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('classroom')
      .populate('teacher', 'name email');

    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    res.json(quiz);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
