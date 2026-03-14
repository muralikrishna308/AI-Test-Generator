require('dotenv').config();
const { generateMCQs } = require('./src/lib/openrouter');

async function testGeneration() {
  console.log('--- Testing AI Content Generation ---');
  console.log('Sending request to OpenRouter API (GPT-4o via OpenAI)...');
  
  try {
    const subject = "Data Structures";
    const topics = ["Arrays", "Linked Lists", "Trees"];
    const difficulty = "Hard";
    const numQuestions = 10;

    console.log(`\nParameters:`);
    console.log(`- Subject: ${subject}`);
    console.log(`- Topics: ${topics.join(', ')}`);
    console.log(`- Difficulty: ${difficulty}`);
    console.log(`- Number of Questions: ${numQuestions}`);
    console.log('\nGenerating... (This usually takes 3-5 seconds)\n');

    const questions = await generateMCQs(subject, topics, difficulty, numQuestions);
    
    console.log('✅ GENERATION SUCCESSFUL!\n');
    console.log(JSON.stringify(questions, null, 2));
    console.log('\n--- Test Complete ---');
  } catch (error) {
    console.error('❌ GENERATION FAILED');
    if (error.response) {
      console.error(`Status: ${error.response.status}`);
      console.error(`Data: ${JSON.stringify(error.response.data)}`);
    } else {
      console.error(error.message);
    }
  }
}

testGeneration();
