const express = require('express');
const { body, validationResult } = require('express-validator');
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const Certificate = require('../models/Certificate');
const InstructorEarning = require('../models/InstructorEarning');
const { auth, requireStudent } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/enrollments
// @desc    Enroll in a course
// @access  Private (Student)
router.post('/', requireStudent, [
  body('course_id').isMongoId()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { course_id } = req.body;

    // Check if course exists and is published
    const course = await Course.findById(course_id);
    if (!course || !course.is_published) {
      return res.status(404).json({ message: 'Course not found or not available' });
    }

    // Check if already enrolled
    const existingEnrollment = await Enrollment.findOne({
      student_id: req.user._id,
      course_id
    });

    if (existingEnrollment) {
      return res.status(400).json({ message: 'Already enrolled in this course' });
    }

    // Create enrollment
    const enrollment = new Enrollment({
      student_id: req.user._id,
      course_id
    });

    await enrollment.save();

    // Create instructor earning record
    const earning = new InstructorEarning({
      instructor_id: course.instructor_id,
      course_id,
      enrollment_id: enrollment._id,
      amount: course.price
    });

    await earning.save();

    await enrollment.populate([
      { path: 'course_id', select: 'title thumbnail_url' },
      { path: 'student_id', select: 'full_name email' }
    ]);

    res.status(201).json({
      success: true,
      enrollment
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/enrollments/my-courses
// @desc    Get student's enrolled courses
// @access  Private (Student)
router.get('/my-courses', requireStudent, async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student_id: req.user._id })
      .populate('course_id')
      .sort({ enrolled_at: -1 });

    res.json({
      success: true,
      enrollments
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/enrollments/:id/progress
// @desc    Update lesson progress
// @access  Private (Student)
router.put('/:id/progress', requireStudent, [
  body('lesson_id').isMongoId(),
  body('completed').isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { lesson_id, completed } = req.body;
    
    const enrollment = await Enrollment.findOne({
      _id: req.params.id,
      student_id: req.user._id
    }).populate('course_id');

    if (!enrollment) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }

    // Find or create lesson progress
    let lessonProgress = enrollment.lesson_progress.find(
      lp => lp.lesson_id.toString() === lesson_id
    );

    if (lessonProgress) {
      lessonProgress.completed = completed;
      lessonProgress.completed_at = completed ? new Date() : null;
    } else {
      enrollment.lesson_progress.push({
        lesson_id,
        completed,
        completed_at: completed ? new Date() : null
      });
    }

    // Calculate overall progress
    const totalLessons = enrollment.course_id.sections.reduce(
      (total, section) => total + section.lessons.length, 0
    );
    const completedLessons = enrollment.lesson_progress.filter(lp => lp.completed).length;
    enrollment.progress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    // Check if course is completed
    if (enrollment.progress === 100 && !enrollment.completed_at) {
      enrollment.completed_at = new Date();
      
      // Generate certificate
      const certificate = new Certificate({
        enrollment_id: enrollment._id
      });
      await certificate.save();
    }

    await enrollment.save();

    res.json({
      success: true,
      enrollment
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/enrollments/:id/certificate
// @desc    Get certificate for completed course
// @access  Private (Student)
router.get('/:id/certificate', requireStudent, async (req, res) => {
  try {
    const enrollment = await Enrollment.findOne({
      _id: req.params.id,
      student_id: req.user._id
    }).populate('course_id', 'title');

    if (!enrollment) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }

    if (!enrollment.completed_at) {
      return res.status(400).json({ message: 'Course not completed yet' });
    }

    const certificate = await Certificate.findOne({ enrollment_id: enrollment._id });

    if (!certificate) {
      return res.status(404).json({ message: 'Certificate not found' });
    }

    res.json({
      success: true,
      certificate: {
        ...certificate.toJSON(),
        course_title: enrollment.course_id.title,
        student_name: req.user.full_name
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
