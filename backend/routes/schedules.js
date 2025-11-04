const express = require('express');
const Classroom = require('../models/Classroom');
const auth = require('../middleware/auth');
const router = express.Router();

// Add schedule to classroom
router.post('/:classroomId', auth, async (req, res) => {
  try {
    const { title, description, date, duration } = req.body;
    const classroom = await Classroom.findById(req.params.classroomId);

    if (!classroom) {
      return res.status(404).json({ message: 'Classroom not found' });
    }

    // Check if user is the teacher
    if (classroom.teacher.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const schedule = {
      title,
      description,
      date: new Date(date),
      duration
    };

    classroom.schedule.push(schedule);
    await classroom.save();

    res.status(201).json(schedule);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get schedules for classroom
router.get('/:classroomId', auth, async (req, res) => {
  try {
    const classroom = await Classroom.findById(req.params.classroomId);

    if (!classroom) {
      return res.status(404).json({ message: 'Classroom not found' });
    }

    // Check if user has access
    if (classroom.teacher.toString() !== req.user.id &&
        !classroom.students.includes(req.user.id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(classroom.schedule);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update schedule
router.put('/:classroomId/:scheduleId', auth, async (req, res) => {
  try {
    const { title, description, date, duration } = req.body;
    const classroom = await Classroom.findById(req.params.classroomId);

    if (!classroom) {
      return res.status(404).json({ message: 'Classroom not found' });
    }

    // Check if user is the teacher
    if (classroom.teacher.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const scheduleIndex = classroom.schedule.findIndex(
      schedule => schedule._id.toString() === req.params.scheduleId
    );

    if (scheduleIndex === -1) {
      return res.status(404).json({ message: 'Schedule not found' });
    }

    classroom.schedule[scheduleIndex] = {
      ...classroom.schedule[scheduleIndex],
      title,
      description,
      date: new Date(date),
      duration
    };

    await classroom.save();
    res.json(classroom.schedule[scheduleIndex]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete schedule
router.delete('/:classroomId/:scheduleId', auth, async (req, res) => {
  try {
    const classroom = await Classroom.findById(req.params.classroomId);

    if (!classroom) {
      return res.status(404).json({ message: 'Classroom not found' });
    }

    // Check if user is the teacher
    if (classroom.teacher.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    classroom.schedule = classroom.schedule.filter(
      schedule => schedule._id.toString() !== req.params.scheduleId
    );

    await classroom.save();
    res.json({ message: 'Schedule deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
