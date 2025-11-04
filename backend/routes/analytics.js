const express = require('express');
const User = require('../models/User');
const Classroom = require('../models/Classroom');
const { Quiz, QuizSubmission } = require('../models/Quiz');
const auth = require('../middleware/auth');
const router = express.Router();

// Get analytics data
router.get('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Get total counts
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalClassrooms = await Classroom.countDocuments({ teacher: req.user.id });
    const totalQuizzes = await Quiz.countDocuments({ teacher: req.user.id });

    // Get quiz submissions for teacher's quizzes
    const teacherQuizzes = await Quiz.find({ teacher: req.user.id }).select('_id');
    const quizIds = teacherQuizzes.map(quiz => quiz._id);

    const submissions = await QuizSubmission.find({ quiz: { $in: quizIds } });

    // Calculate average score
    let totalScore = 0;
    let totalPossible = 0;
    submissions.forEach(sub => {
      totalScore += sub.score;
      totalPossible += sub.totalPoints;
    });

    const averageScore = totalPossible > 0 ? Math.round((totalScore / totalPossible) * 100) : 0;

    // Calculate participation rate
    const uniqueStudents = new Set(submissions.map(sub => sub.student.toString()));
    const participationRate = totalStudents > 0 ? Math.round((uniqueStudents.size / totalStudents) * 100) : 0;

    // Get active students (students who submitted quizzes in last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recentSubmissions = await QuizSubmission.find({
      quiz: { $in: quizIds },
      submittedAt: { $gte: thirtyDaysAgo }
    });
    const activeStudents = new Set(recentSubmissions.map(sub => sub.student.toString())).size;

    // Get student progress
    const studentProgress = await User.find({ role: 'student' }).select('name email').then(async (students) => {
      const progressPromises = students.map(async (student) => {
        const studentSubmissions = submissions.filter(sub =>
          sub.student.toString() === student._id.toString()
        );

        if (studentSubmissions.length === 0) {
          return {
            _id: student._id,
            name: student.name,
            progress: 0
          };
        }

        const totalScore = studentSubmissions.reduce((sum, sub) => sum + sub.score, 0);
        const totalPossible = studentSubmissions.reduce((sum, sub) => sum + sub.totalPoints, 0);
        const progress = totalPossible > 0 ? Math.round((totalScore / totalPossible) * 100) : 0;

        return {
          _id: student._id,
          name: student.name,
          progress
        };
      });

      return Promise.all(progressPromises);
    });

    res.json({
      totalStudents,
      totalClassrooms,
      totalQuizzes,
      averageScore,
      participationRate,
      activeStudents,
      studentProgress
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
