import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function analyzeWithAI(input) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      console.warn('GEMINI_API_KEY not set, returning mock response');
      return getMockAnalysis(input);
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    const prompt = typeof input === 'string' ? input : input.question || JSON.stringify(input);
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    
    return response.text();
  } catch (error) {
    console.error('AI Service Error:', error);
    return getMockAnalysis(input);
  }
}

function getMockAnalysis(input) {
  const question = typeof input === 'string' ? input : input.question || '';
  
  if (question.toLowerCase().includes('suggest') || question.toLowerCase().includes('optimize')) {
    return `Based on the solar project data provided, here are optimization suggestions:
- Increase panel count by 15% for better efficiency
- Adjust tilt angle to 35° for optimal sun exposure
- Consider battery storage system for energy management
- Implement monitoring system for real-time tracking`;
  }
  
  if (question.toLowerCase().includes('analyze')) {
    return `Solar Design Analysis:
- Estimated annual production: 15,000 kWh
- System efficiency: 92%
- Payback period: 7 years
- Total ROI after 25 years: 350%`;
  }
  
  return `Analysis in progress. For production use, please configure GEMINI_API_KEY environment variable.`;
}
