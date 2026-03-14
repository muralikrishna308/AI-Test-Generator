const express = require('express');
const router = express.Router();
const { generateMCQs, summarizeSyllabus } = require('../lib/openrouter');

// AI Generation Proxy
router.post('/', async (req, res) => {
  try {
    const { subject, topics, difficulty, numQuestions } = req.body;

    if (!subject) return res.status(400).json({ message: 'Subject is required' });
    if (!topics || !Array.isArray(topics) || topics.length === 0) {
      return res.status(400).json({ message: 'At least one topic is required' });
    }

    const count = Math.min(Math.max(parseInt(numQuestions) || 10, 1), 50);
    const diff = ['Easy', 'Medium', 'Hard'].includes(difficulty) ? difficulty : 'Medium';

    const questions = await generateMCQs(subject, topics, diff, count);
    
    res.json({ 
      success: true, 
      count: questions.length,
      questions 
    });

  } catch (err) {
    console.error('Generation Error:', err.message);
    res.status(500).json({ 
      message: 'Failed to generate test. Please try again.',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
});

// Syllabus Summarizer Proxy
router.post('/summarize', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || text.trim().length === 0) {
      return res.status(400).json({ message: 'Syllabus text is required' });
    }

    const topics = await summarizeSyllabus(text);
    res.json({ success: true, topics });

  } catch (err) {
    console.error('Summarize Error:', err.message);
    res.status(500).json({ 
      message: 'Failed to summarize syllabus. Please try again.',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
});

module.exports = router;
