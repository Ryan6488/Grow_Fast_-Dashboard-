const express = require('express');
const { body, validationResult } = require('express-validator');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const InstructorEarning = require('../models/InstructorEarning');
const Review = require('../models/Review');
const { requireInstructor } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/instructor/dashboard
// @desc    Get instructor dashboard data
// @access  Private (Instructor)
router.get('/dashboard', requireInstructor, async (req, res) => {
  try {
    const instructorId = req.user._id;

    // Get instructor's courses
    const courses = await Course.find({ instructor_id: instructorId });
    const courseIds = courses.map(course => course._id);

    // Get enrollments for instructor's courses
    const enrollments = await Enrollment.find({ course_id: { $in: courseIds } })
      .populate('student_id', 'full_name email')
      .populate('course_id', 'title');

    // Get earnings
    const earnings = await InstructorEarning.find({ instructor_id: instructorId });
    const totalEarnings = earnings.reduce((sum, earning) => sum + earning.amount, 0);
    const pendingEarnings = earnings
      .filter(earning => earning.status === 'pending')
      .reduce((sum, earning) => sum + earning.amount, 0);

    // Get reviews for instructor's courses
    const reviews = await Review.find({ course_id: { $in: courseIds } })
      .populate('student_id', 'full_name')
      .populate('course_id', 'title')
      .sort({ created_at: -1 });

    // Calculate average rating
    const avgRating = reviews.length > 0 
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
      : 0;

    // Get monthly earnings (last 12 months)
    const monthlyEarnings = await InstructorEarning.aggregate([
      { $match: { instructor_id: instructorId } },
      {
        $group: {
          _id: {
            year: { $year: '$earned_at' },
            month: { $month: '$earned_at' }
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 }
    ]);

    res.json({
      success: true,
      dashboard: {
        totalCourses: courses.length,
        publishedCourses: courses.filter(course => course.is_published).length,
        totalStudents: enrollments.length,
        totalEarnings,
        pendingEarnings,
        averageRating: Math.round(avgRating * 10) / 10,
        totalReviews: reviews.length,
        recentEnrollments: enrollments.slice(0, 10),
        recentReviews: reviews.slice(0, 5),
        monthlyEarnings
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/instructor/courses
// @desc    Get instructor's courses
// @access  Private (Instructor)
router.get('/courses', requireInstructor, async (req, res) => {
  try {
    const courses = await Course.find({ instructor_id: req.user._id })
      .sort({ created_at: -1 });

    // Get enrollment counts for each course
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

    res.json({
      success: true,
      courses: coursesWithStats
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/instructor/students
// @desc    Get students enrolled in instructor's courses
// @access  Private (Instructor)
router.get('/students', requireInstructor, async (req, res) => {
  try {
    const courses = await Course.find({ instructor_id: req.user._id });
    const courseIds = courses.map(course => course._id);

    const enrollments = await Enrollment.find({ course_id: { $in: courseIds } })
      .populate('student_id', 'full_name email avatar_url')
      .populate('course_id', 'title')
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

// @route   GET /api/instructor/earnings
// @desc    Get instructor earnings
// @access  Private (Instructor)
router.get('/earnings', requireInstructor, async (req, res) => {
  try {
    const earnings = await InstructorEarning.find({ instructor_id: req.user._id })
      .populate('course_id', 'title')
      .populate('enrollment_id')
      .sort({ earned_at: -1 });

    const totalEarnings = earnings.reduce((sum, earning) => sum + earning.amount, 0);
    const pendingEarnings = earnings
      .filter(earning => earning.status === 'pending')
      .reduce((sum, earning) => sum + earning.amount, 0);
    const paidEarnings = earnings
      .filter(earning => earning.status === 'paid')
      .reduce((sum, earning) => sum + earning.amount, 0);

    res.json({
      success: true,
      earnings: {
        total: totalEarnings,
        pending: pendingEarnings,
        paid: paidEarnings,
        transactions: earnings
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/instructor/analytics
// @desc    Get instructor analytics
// @access  Private (Instructor)
router.get('/analytics', requireInstructor, async (req, res) => {
  try {
    const instructorId = req.user._id;
    const courses = await Course.find({ instructor_id: instructorId });
    const courseIds = courses.map(course => course._id);

    // Enrollment analytics
    const enrollmentStats = await Enrollment.aggregate([
      { $match: { course_id: { $in: courseIds } } },
      {
        $group: {
          _id: {
            year: { $year: '$enrolled_at' },
            month: { $month: '$enrolled_at' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 }
    ]);

    // Course completion rates
    const completionStats = await Enrollment.aggregate([
      { $match: { course_id: { $in: courseIds } } },
      {
        $group: {
          _id: '$course_id',
          total: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $ne: ['$completed_at', null] }, 1, 0] }
          }
        }
      }
    ]);

    // Popular courses
    const popularCourses = await Enrollment.aggregate([
      { $match: { course_id: { $in: courseIds } } },
      {
        $group: {
          _id: '$course_id',
          enrollments: { $sum: 1 }
        }
      },
      { $sort: { enrollments: -1 } },
      { $limit: 5 }
    ]);

    const populatedCourses = await Course.populate(popularCourses, {
      path: '_id',
      select: 'title'
    });

    res.json({
      success: true,
      analytics: {
        enrollmentTrends: enrollmentStats,
        completionRates: completionStats,
        popularCourses: populatedCourses
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
