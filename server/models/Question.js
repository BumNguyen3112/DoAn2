const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema({
  subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  content: { type: String, required: true },
  options: [{ type: String, required: true }],
  correctAnswer: { type: String, required: true },
  level: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' }
});

// QUAN TRỌNG:
module.exports = mongoose.model('Question', QuestionSchema);