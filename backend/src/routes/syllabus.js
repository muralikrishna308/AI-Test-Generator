const express = require('express');
const Syllabus = require('../models/Syllabus');
const auth = require('../middleware/auth');
const router = express.Router();

// GET /api/syllabus - list user's syllabi
router.get('/', auth, async (req, res) => {
  try {
    const syllabi = await Syllabus.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, syllabi });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/syllabus - create syllabus
router.post('/', auth, async (req, res) => {
  try {
    const { subject, topics, description } = req.body;
    if (!subject || !topics || topics.length === 0) {
      return res.status(400).json({ success: false, message: 'Subject and topics are required' });
    }
    const syllabus = new Syllabus({ userId: req.user._id, subject, topics, description });
    await syllabus.save();
    res.status(201).json({ success: true, syllabus });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/syllabus/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const syllabus = await Syllabus.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!syllabus) return res.status(404).json({ success: false, message: 'Syllabus not found' });
    res.json({ success: true, message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
