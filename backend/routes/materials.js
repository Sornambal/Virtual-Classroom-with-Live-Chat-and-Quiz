const express = require('express');
const multer = require('multer');
const Classroom = require('../models/Classroom');
const auth = require('../middleware/auth');
const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage });

// Upload material
router.post('/upload/:classroomId', auth, upload.single('file'), async (req, res) => {
  try {
    const classroom = await Classroom.findById(req.params.classroomId);

    if (!classroom) {
      return res.status(404).json({ message: 'Classroom not found' });
    }

    // Check if user is the teacher
    if (classroom.teacher.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const material = {
      title: req.body.title,
      description: req.body.description,
      fileUrl: req.file.path,
      uploadedAt: new Date()
    };

    classroom.materials.push(material);
    await classroom.save();

    res.status(201).json(material);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get materials for classroom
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

    res.json(classroom.materials);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete material
router.delete('/:classroomId/:materialId', auth, async (req, res) => {
  try {
    const classroom = await Classroom.findById(req.params.classroomId);

    if (!classroom) {
      return res.status(404).json({ message: 'Classroom not found' });
    }

    // Check if user is the teacher
    if (classroom.teacher.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    classroom.materials = classroom.materials.filter(
      material => material._id.toString() !== req.params.materialId
    );

    await classroom.save();
    res.json({ message: 'Material deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
