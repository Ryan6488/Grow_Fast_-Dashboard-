const mongoose = require('mongoose');

const courseLessonSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    default: ''
  },
  video_url: {
    type: String,
    default: ''
  },
  duration_minutes: {
    type: Number,
    default: 0
  },
  order_index: {
    type: Number,
    required: true
  },
  is_free: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

const courseSectionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  order_index: {
    type: Number,
    required: true
  },
  lessons: [courseLessonSchema]
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  thumbnail_url: {
    type: String,
    default: ''
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  level: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    required: true
  },
  category: {
    type: String,
    default: ''
  },
  instructor_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  is_published: {
    type: Boolean,
    default: false
  },
  sections: [courseSectionSchema],
  tags: [{
    type: String,
    trim: true
  }],
  requirements: [{
    type: String,
    trim: true
  }],
  what_you_will_learn: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Virtual for enrollments count
courseSchema.virtual('enrollments_count', {
  ref: 'Enrollment',
  localField: '_id',
  foreignField: 'course_id',
  count: true
});

// Virtual for average rating
courseSchema.virtual('average_rating', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'course_id',
  options: { match: { rating: { $exists: true } } }
});

courseSchema.set('toJSON', { virtuals: true });
courseSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Course', courseSchema);
