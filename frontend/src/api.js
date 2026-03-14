import axios from 'axios';

// Only used for test generation now
const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 120000,
});

export const generateAPI = {
  // Generate MCQs from our local Express backend proxy
  generate: (data) => api.post('/generate', data),
  
  // Extract topics from raw text
  summarize: (text) => api.post('/generate/summarize', { text }),
};

// All other API calls are handled directly via Firebase SDK in components:
// authAPI -> replaced by Firebase Auth
// syllabusAPI -> deprecated
// papersAPI -> replaced by Firebase Firestore
