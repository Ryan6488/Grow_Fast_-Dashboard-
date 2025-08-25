const mongoose = require('mongoose');

const instructorEarningSchema = new mongoose.Schema({
  instructor_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  course_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  enrollment_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Enrollment',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  commission_rate: {
    type: Number,
    default: 0.7, // 70% to instructor, 30% platform fee
    min: 0,
    max: 1
  },
  platform_fee: {
    type: Number,
    required: true,
    min: 0
  },
  earned_at: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['pending', 'paid', 'cancelled'],
    default: 'pending'
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Calculate platform fee before saving
instructorEarningSchema.pre('save', function(next) {
  if (this.isModified('amount') || this.isModified('commission_rate')) {
    this.platform_fee = this.amount * (1 - this.commission_rate);
    this.amount = this.amount * this.commission_rate;
  }
  next();
});

module.exports = mongoose.model('InstructorEarning', instructorEarningSchema);
