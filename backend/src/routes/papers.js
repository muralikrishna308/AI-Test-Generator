const express = require('express');
const TestPaper = require('../models/TestPaper');
const auth = require('../middleware/auth');
const router = express.Router();

// GET /api/papers - list user's papers
router.get('/', auth, async (req, res) => {
  try {
    const papers = await TestPaper.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .select('-questions'); // exclude questions in list view for performance
    res.json({ success: true, papers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/papers/:id - get single paper
router.get('/:id', auth, async (req, res) => {
  try {
    const paper = await TestPaper.findOne({ _id: req.params.id, userId: req.user._id });
    if (!paper) return res.status(404).json({ success: false, message: 'Test paper not found' });
    res.json({ success: true, paper });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/papers - save paper
router.post('/', auth, async (req, res) => {
  try {
    const { title, subject, topics, difficulty, numQuestions, questions, syllabusId } = req.body;

    if (!title || !subject || !difficulty || !questions || questions.length === 0) {
      return res.status(400).json({ success: false, message: 'Title, subject, difficulty, and questions are required' });
    }

    const paper = new TestPaper({
      userId: req.user._id,
      syllabusId: syllabusId || null,
      title,
      subject,
      topics: topics || [],
      difficulty,
      numQuestions: numQuestions || questions.length,
      questions
    });

    await paper.save();
    res.status(201).json({ success: true, paper });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/papers/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const paper = await TestPaper.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!paper) return res.status(404).json({ success: false, message: 'Paper not found' });
    res.json({ success: true, message: 'Test paper deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
