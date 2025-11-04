const express = require('express');
const User = require('../models/User');
const Classroom = require('../models/Classroom');
const { Quiz, QuizSubmission } = require('../models/Quiz');
const Message = require('../models/Message');
const auth = require('../middleware/auth');
const router = express.Router();

// Middleware to check admin role
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admin role required.' });
  }
  next();
};

// Get all users
router.get('/users', auth, requireAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user role
router.put('/users/:id/role', auth, requireAdmin, async (req, res) => {
  try {
    const { role } = req.body;
    if (!['student', 'teacher', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete user
router.delete('/users/:id', auth, requireAdmin, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Remove user from all classrooms
    await Classroom.updateMany(
      { students: user._id },
      { $pull: { students: user._id } }
    );

    // Delete user's classrooms
    await Classroom.deleteMany({ teacher: user._id });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all classrooms
router.get('/classrooms', auth, requireAdmin, async (req, res) => {
  try {
    const classrooms = await Classroom.find()
      .populate('teacher', 'name email')
      .populate('students', 'name email');
    res.json(classrooms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete classroom
router.delete('/classrooms/:id', auth, requireAdmin, async (req, res) => {
  try {
    const classroom = await Classroom.findByIdAndDelete(req.params.id);
    if (!classroom) {
      return res.status(404).json({ message: 'Classroom not found' });
    }

    // Delete related quizzes and submissions
    await Quiz.deleteMany({ classroom: req.params.id });
    await QuizSubmission.deleteMany({ quiz: { $in: await Quiz.find({ classroom: req.params.id }).select('_id') } });

    // Delete messages
    await Message.deleteMany({ classroom: req.params.id });

    res.json({ message: 'Classroom deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get system statistics
router.get('/stats', auth, requireAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalTeachers = await User.countDocuments({ role: 'teacher' });
    const totalAdmins = await User.countDocuments({ role: 'admin' });
    const totalClassrooms = await Classroom.countDocuments();
    const totalQuizzes = await Quiz.countDocuments();
    const totalMessages = await Message.countDocuments();

    res.json({
      totalUsers,
      totalStudents,
      totalTeachers,
      totalAdmins,
      totalClassrooms,
      totalQuizzes,
      totalMessages
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Moderate chat messages
router.delete('/messages/:id', auth, requireAdmin, async (req, res) => {
  try {
    const message = await Message.findByIdAndDelete(req.params.id);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    res.json({ message: 'Message deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Generate reports
router.get('/reports', auth, requireAdmin, async (req, res) => {
  try {
    const { type } = req.query;

    let report = {};

    switch (type) {
      case 'users':
        report = await User.aggregate([
          {
            $group: {
              _id: '$role',
              count: { $sum: 1 }
            }
          }
        ]);
        break;

      case 'classrooms':
        report = await Classroom.aggregate([
          {
            $lookup: {
              from: 'users',
              localField: 'teacher',
              foreignField: '_id',
              as: 'teacherInfo'
            }
          },
          {
            $project: {
              name: 1,
              code: 1,
              studentCount: { $size: '$students' },
              teacherName: { $arrayElemAt: ['$teacherInfo.name', 0] }
            }
          }
        ]);
        break;

      case 'activity':
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        report = {
          recentUsers: await User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
          recentClassrooms: await Classroom.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
          recentQuizzes: await Quiz.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
          recentMessages: await Message.countDocuments({ createdAt: { $gte: thirtyDaysAgo } })
        };
        break;

      default:
        return res.status(400).json({ message: 'Invalid report type' });
    }

    res.json(report);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
