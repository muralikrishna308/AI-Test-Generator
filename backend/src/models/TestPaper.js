const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: String,
  options: [String],
  correctAnswer: Number, // index 0-3
  explanation: String
}, { _id: false });

const testPaperSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  syllabusId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Syllabus',
    default: null
  },
  title: {
    type: String,
    required: true
  },
  subject: {
    type: String,
    required: true
  },
  topics: [String],
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    required: true
  },
  numQuestions: {
    type: Number,
    required: true
  },
  questions: [questionSchema],
  isSaved: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model('TestPaper', testPaperSchema);
