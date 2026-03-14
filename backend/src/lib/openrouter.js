const axios = require('axios');

const buildMCQPrompt = (subject, topics, difficulty, numQuestions) => {
  return `You are an expert educator and test maker. Generate exactly ${numQuestions} multiple choice questions (MCQs) for a ${difficulty} level test.

Subject: ${subject}
Topics: ${topics.join(', ')}
Difficulty: ${difficulty}

Requirements:
- Each question must be clear, concise, and directly related to the topics
- For Easy: basic conceptual questions
- For Medium: application and understanding questions
- For Hard: analysis, synthesis, and complex problem-solving questions
- Each question must have exactly 4 options (A, B, C, D)
- Exactly one correct answer per question
- Include a brief explanation for the correct answer

IMPORTANT: Respond ONLY with a valid JSON array. No markdown, no extra text.

Format:
[
  {
    "question": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0,
    "explanation": "Brief explanation of why this is correct."
  }
]

correctAnswer is the 0-based index (0=A, 1=B, 2=C, 3=D).
Generate exactly ${numQuestions} questions now:`;
};

const generateMCQs = async (subject, topics, difficulty, numQuestions) => {
  const prompt = buildMCQPrompt(subject, topics, difficulty, numQuestions);

  const response = await axios.post(
    'https://openrouter.ai/api/v1/chat/completions',
    {
      model: process.env.OPENROUTER_MODEL || 'openai/gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'You are an expert educator. Always respond with valid JSON only. No markdown code blocks, no extra text.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1000
    },
    {
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:5173',
        'X-Title': 'AI Test Generator'
      }
    }
  );

  const content = response.data.choices[0].message.content.trim();
  
  // Strip markdown code fences if present
  let jsonStr = content;
  if (jsonStr.startsWith('```')) {
    jsonStr = jsonStr.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim();
  }

  const questions = JSON.parse(jsonStr);

  if (!Array.isArray(questions)) {
    throw new Error('AI returned invalid format (not an array)');
  }

  return questions.slice(0, numQuestions).map(q => ({
    question: q.question || '',
    options: Array.isArray(q.options) ? q.options.slice(0, 4) : [],
    correctAnswer: typeof q.correctAnswer === 'number' ? q.correctAnswer : 0,
    explanation: q.explanation || ''
  }));
};

const summarizeSyllabus = async (rawText) => {
  const prompt = `Extract a list of core topics from the following syllabus or educational text. 
Identify the most important distinct subjects that could be used to generate multiple choice questions.

Input:
"${rawText}"

Requirements:
- List exactly the specific sub-topics/chapters.
- Each topic should be short (1-5 words).
- Respond ONLY with a valid JSON array of strings. No markdown, no extra text.

Format:
["Topic 1", "Topic 2", "Topic 3"]
`;

  const response = await axios.post(
    'https://openrouter.ai/api/v1/chat/completions',
    {
      model: process.env.OPENROUTER_MODEL || 'openai/gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'You are an educational assistant that extracts knowledge topics. Always respond with valid JSON arrays only.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3, // Lower temperature for more structured extraction
      max_tokens: 300
    },
    {
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:5173',
        'X-Title': 'AI Test Generator'
      }
    }
  );

  const content = response.data.choices[0].message.content.trim();
  
  let jsonStr = content;
  if (jsonStr.startsWith('```')) {
    jsonStr = jsonStr.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim();
  }

  try {
    const topics = JSON.parse(jsonStr);
    return Array.isArray(topics) ? topics : [];
  } catch (err) {
    console.error('Extraction JSON Error:', err.message, 'Content:', content);
    return [];
  }
};

module.exports = { generateMCQs, summarizeSyllabus };
