const express = require('express');
const router = express.Router();
const { 
  generateFormSuggestions, 
  improveQuestionPhrasing, 
  suggestFieldType 
} = require('../services/geminiService');

router.post('/generate-form', async (req, res) => {
  try {
    const { purpose, formType } = req.body;

    if (!purpose) {
      return res.status(400).json({ message: 'Purpose is required' });
    }

    const suggestions = await generateFormSuggestions(purpose, formType);
    res.json(suggestions);
  } catch (error) {
    console.error('AI Generation Error:', error);
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ 
      message: error.message || 'Failed to generate suggestions',
      error: error.message 
    });
  }
});

router.post('/improve-question', async (req, res) => {
  try {
    const { label, fieldType, context } = req.body;

    if (!label) {
      return res.status(400).json({ message: 'Question label is required' });
    }

    const improvement = await improveQuestionPhrasing(label, fieldType, context);
    res.json(improvement);
  } catch (error) {
    console.error('AI Improvement Error:', error);
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ 
      message: error.message || 'Failed to improve question',
      error: error.message 
    });
  }
});

router.post('/suggest-field-type', async (req, res) => {
  try {
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({ message: 'Question is required' });
    }

    const suggestion = await suggestFieldType(question);
    res.json(suggestion);
  } catch (error) {
    console.error('AI Suggestion Error:', error);
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ 
      message: error.message || 'Failed to suggest field type',
      error: error.message 
    });
  }
});

module.exports = router;
