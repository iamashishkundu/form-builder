const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash-lite';

function handleGeminiError(error) {
  if (error.message?.includes('429') || error.message?.includes('quota')) {
    const quotaError = new Error('AI service rate limit exceeded. Please wait a minute and try again.');
    quotaError.statusCode = 429;
    throw quotaError;
  }
  if (error.message?.includes('404') || error.message?.includes('not found')) {
    const modelError = new Error('AI model not available. Please check your API configuration.');
    modelError.statusCode = 503;
    throw modelError;
  }
  if (error.message?.includes('API key')) {
    const keyError = new Error('Invalid API key. Please check your Gemini API key configuration.');
    keyError.statusCode = 401;
    throw keyError;
  }
  throw error;
}

async function generateFormSuggestions(purpose, formType = 'general') {
  const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });

  const prompt = `You are an expert form designer. Based on the form purpose provided, suggest appropriate form fields with optimal question phrasing.

Form Type: ${formType}
Purpose: "${purpose}"

Return ONLY a valid JSON object (no markdown, no code blocks) with this exact structure:
{
  "title": "Suggested form title",
  "description": "Brief form description",
  "fields": [
    {
      "type": "text|textarea|number|email|phone|date|select|radio|checkbox|rating",
      "label": "Question label with good phrasing",
      "placeholder": "Helpful placeholder text",
      "required": true or false,
      "options": ["option1", "option2"]
    }
  ]
}

Guidelines:
- Use clear, concise question phrasing
- Choose appropriate field types for each question
- Include 5-10 relevant fields
- Order fields logically
- Make essential fields required
- For rating fields, use scales of 1-5
- For select/radio/checkbox, provide relevant options
- options array is ONLY for select, radio, checkbox types`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    let cleanedText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const jsonMatch = cleanedText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    throw new Error('Could not parse AI response');
  } catch (error) {
    console.error('Gemini API Error:', error);
    handleGeminiError(error);
  }
}

async function improveQuestionPhrasing(currentLabel, fieldType, context = '') {
  const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });

  const prompt = `You are an expert at writing clear, unbiased survey questions. Improve the given question while maintaining its intent.

Field Type: ${fieldType}
Current Question: "${currentLabel}"
${context ? `Form Context: ${context}` : ''}

Return ONLY a valid JSON object (no markdown, no code blocks):
{
  "improvedLabel": "Better phrased question",
  "alternatives": ["Alternative 1", "Alternative 2"],
  "tips": "Brief tip about why this phrasing is better"
}`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    let cleanedText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const jsonMatch = cleanedText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    throw new Error('Could not parse AI response');
  } catch (error) {
    console.error('Gemini API Error:', error);
    handleGeminiError(error);
  }
}

async function suggestFieldType(question) {
  const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });

  const prompt = `You are a form design expert. Analyze the question and suggest the most appropriate field type.

Question: "${question}"

Available types: text, textarea, number, email, phone, date, select, radio, checkbox, rating

Return ONLY a valid JSON object (no markdown, no code blocks):
{
  "suggestedType": "fieldType",
  "confidence": 0.0 to 1.0,
  "reasoning": "Brief explanation",
  "options": ["option1", "option2"]
}

Note: options array should only be included if suggestedType is select, radio, or checkbox`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    let cleanedText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const jsonMatch = cleanedText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    throw new Error('Could not parse AI response');
  } catch (error) {
    console.error('Gemini API Error:', error);
    handleGeminiError(error);
  }
}

module.exports = {
  generateFormSuggestions,
  improveQuestionPhrasing,
  suggestFieldType
};
