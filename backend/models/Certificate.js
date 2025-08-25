const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema({
  enrollment_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Enrollment',
    required: true,
    unique: true
  },
  certificate_url: {
    type: String,
    default: ''
  },
  certificate_number: {
    type: String,
    unique: true,
    required: true
  },
  issued_at: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Generate certificate number before saving
certificateSchema.pre('save', function(next) {
  if (!this.certificate_number) {
    this.certificate_number = 'CERT-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
  }
  next();
});

module.exports = mongoose.model('Certificate', certificateSchema);
