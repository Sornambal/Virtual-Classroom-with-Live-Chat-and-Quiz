const express = require('express');
const Classroom = require('../models/Classroom');
const auth = require('../middleware/auth');
const router = express.Router();

// Generate unique classroom code
const generateClassCode = () => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
};

// Create classroom
router.post('/', auth, async (req, res) => {
  try {
    const { name, description, subject } = req.body;
    
    const classroom = await Classroom.create({
      name,
      description,
      subject,
      code: generateClassCode(),
      teacher: req.user.id
    });

    res.status(201).json(classroom);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get all classrooms for teacher
router.get('/my-classrooms', auth, async (req, res) => {
  try {
    let classrooms;
    if (req.user.role === 'teacher') {
      classrooms = await Classroom.find({ teacher: req.user.id })
        .populate('students', 'name email');
    } else {
      classrooms = await Classroom.find({ students: req.user.id })
        .populate('teacher', 'name email');
    }
    res.json(classrooms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Join classroom by code
router.post('/join', auth, async (req, res) => {
  try {
    const { code } = req.body;
    const classroom = await Classroom.findOne({ code });
    
    if (!classroom) {
      return res.status(404).json({ message: 'Classroom not found' });
    }

    // Check if student is already enrolled
    if (classroom.students.includes(req.user.id)) {
      return res.status(400).json({ message: 'Already enrolled in this classroom' });
    }

    classroom.students.push(req.user.id);
    await classroom.save();

    await classroom.populate('teacher', 'name email');

    // Create notification for teacher
    const { createNotification } = require('./notifications');
    await createNotification(
      classroom.teacher,
      'classroom_invitation',
      'New Student Joined',
      `${req.user.name} has joined your classroom "${classroom.name}"`,
      { classroomId: classroom._id, studentId: req.user.id }
    );

    res.json(classroom);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get classroom details
router.get('/:id', auth, async (req, res) => {
  try {
    const classroom = await Classroom.findById(req.params.id)
      .populate('teacher', 'name email')
      .populate('students', 'name email');
    
    if (!classroom) {
      return res.status(404).json({ message: 'Classroom not found' });
    }

    // Check if user has access to this classroom
    if (classroom.teacher._id.toString() !== req.user.id && 
        !classroom.students.some(student => student._id.toString() === req.user.id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(classroom);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
