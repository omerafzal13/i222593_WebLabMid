const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    minlength: [5, 'Title must be at least 5 characters'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
  },
  priority: {
    type: String,
    enum: ['critical', 'high', 'medium'],
    required: [true, 'Priority is required'],
    default: 'medium',
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'completed'],
    default: 'pending',
  },
  minVolunteers: {
    type: Number,
    required: [true, 'Minimum volunteers is required'],
    min: [1, 'At least 1 volunteer is required'],
    default: 1,
  },
  requiredSkills: {
    type: [String],
    default: [],
  },
  assignedVolunteers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Volunteer',
  }],
}, {
  timestamps: true,
});

module.exports = mongoose.model('Task', taskSchema);
