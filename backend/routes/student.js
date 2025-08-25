const express = require('express');
const { body, validationResult } = require('express-validator');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Certificate = require('../models/Certificate');
const Review = require('../models/Review');
const { requireStudent } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/student/dashboard
// @desc    Get student dashboard data
// @access  Private (Student)
router.get('/dashboard', requireStudent, async (req, res) => {
  try {
    const studentId = req.user._id;

    // Get student's enrollments
    const enrollments = await Enrollment.find({ student_id: studentId })
      .populate('course_id')
      .sort({ enrolled_at: -1 });

    // Get certificates
    const certificates = await Certificate.find({
      enrollment_id: { $in: enrollments.map(e => e._id) }
    }).populate({
      path: 'enrollment_id',
      populate: { path: 'course_id', select: 'title' }
    });

    // Calculate progress statistics
    const totalCourses = enrollments.length;
    const completedCourses = enrollments.filter(e => e.completed_at).length;
    const inProgressCourses = enrollments.filter(e => !e.completed_at && e.progress > 0).length;
    const averageProgress = totalCourses > 0 
      ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / totalCourses)
      : 0;

    // Get recent activity
    const recentEnrollments = enrollments.slice(0, 5);

    // Get recommended courses (based on enrolled course categories)
    const enrolledCategories = enrollments
      .map(e => e.course_id.category)
      .filter(Boolean);
    
    const recommendedCourses = await Course.find({
      category: { $in: enrolledCategories },
      is_published: true,
      _id: { $nin: enrollments.map(e => e.course_id._id) }
    }).limit(5);

    res.json({
      success: true,
      dashboard: {
        totalCourses,
        completedCourses,
        inProgressCourses,
        averageProgress,
        totalCertificates: certificates.length,
        recentEnrollments,
        recommendedCourses
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/student/courses
// @desc    Get student's enrolled courses
// @access  Private (Student)
router.get('/courses', requireStudent, async (req, res) => {
  try {
    const { status } = req.query; // 'all', 'in-progress', 'completed'
    
    let query = { student_id: req.user._id };
    
    if (status === 'completed') {
      query.completed_at = { $ne: null };
    } else if (status === 'in-progress') {
      query.completed_at = null;
      query.progress = { $gt: 0 };
    }

    const enrollments = await Enrollment.find(query)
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

// @route   GET /api/student/certificates
// @desc    Get student's certificates
// @access  Private (Student)
router.get('/certificates', requireStudent, async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ 
      student_id: req.user._id,
      completed_at: { $ne: null }
    });

    const certificates = await Certificate.find({
      enrollment_id: { $in: enrollments.map(e => e._id) }
    }).populate({
      path: 'enrollment_id',
      populate: { 
        path: 'course_id', 
        select: 'title instructor_id',
        populate: { path: 'instructor_id', select: 'full_name' }
      }
    });

    res.json({
      success: true,
      certificates
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/student/browse
// @desc    Browse available courses
// @access  Private (Student)
router.get('/browse', requireStudent, async (req, res) => {
  try {
    const { category, level, search, page = 1, limit = 12 } = req.query;
    
    // Get student's enrolled course IDs
    const enrollments = await Enrollment.find({ student_id: req.user._id });
    const enrolledCourseIds = enrollments.map(e => e.course_id);

    const query = { 
      is_published: true,
      _id: { $nin: enrolledCourseIds } // Exclude already enrolled courses
    };
    
    if (category) query.category = category;
    if (level) query.level = level;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const courses = await Course.find(query)
      .populate('instructor_id', 'full_name avatar_url')
      .sort({ created_at: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Get enrollment counts and ratings for each course
    const coursesWithStats = await Promise.all(
      courses.map(async (course) => {
        const enrollmentCount = await Enrollment.countDocuments({ course_id: course._id });
        const reviews = await Review.find({ course_id: course._id });
        const avgRating = reviews.length > 0 
          ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
          : 0;

        return {
          ...course.toJSON(),
          enrollments_count: enrollmentCount,
          average_rating: Math.round(avgRating * 10) / 10,
          reviews_count: reviews.length
        };
      })
    );

    const total = await Course.countDocuments(query);

    res.json({
      success: true,
      courses: coursesWithStats,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/student/reviews
// @desc    Add review for a course
// @access  Private (Student)
router.post('/reviews', requireStudent, [
  body('course_id').isMongoId(),
  body('rating').isInt({ min: 1, max: 5 }),
  body('comment').optional().trim().isLength({ max: 1000 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { course_id, rating, comment } = req.body;

    // Check if student is enrolled in the course
    const enrollment = await Enrollment.findOne({
      student_id: req.user._id,
      course_id
    });

    if (!enrollment) {
      return res.status(400).json({ message: 'You must be enrolled in this course to leave a review' });
    }

    // Check if review already exists
    const existingReview = await Review.findOne({
      student_id: req.user._id,
      course_id
    });

    if (existingReview) {
      // Update existing review
      existingReview.rating = rating;
      existingReview.comment = comment || '';
      await existingReview.save();

      await existingReview.populate('student_id', 'full_name avatar_url');

      return res.json({
        success: true,
        review: existingReview
      });
    }

    // Create new review
    const review = new Review({
      course_id,
      student_id: req.user._id,
      rating,
      comment: comment || ''
    });

    await review.save();
    await review.populate('student_id', 'full_name avatar_url');

    res.status(201).json({
      success: true,
      review
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/student/wishlist
// @desc    Get student's wishlist (placeholder for future implementation)
// @access  Private (Student)
router.get('/wishlist', requireStudent, async (req, res) => {
  try {
    // This is a placeholder - you can implement wishlist functionality later
    res.json({
      success: true,
      wishlist: [],
      message: 'Wishlist feature coming soon'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
