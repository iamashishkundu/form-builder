const express = require('express');
const router = express.Router();
const Response = require('../models/Response');
const Form = require('../models/Form');

router.post('/', async (req, res) => {
  try {
    const { formId, answers, metadata } = req.body;

    const form = await Form.findById(formId);
    if (!form) {
      return res.status(404).json({ message: 'Form not found' });
    }
    if (!form.isPublished) {
      return res.status(400).json({ message: 'Form is not accepting responses' });
    }

    const enrichedAnswers = answers.map(answer => {
      const field = form.fields.find(f => f.id === answer.fieldId);
      return {
        ...answer,
        fieldLabel: field?.label || '',
        fieldType: field?.type || ''
      };
    });

    const response = new Response({
      formId,
      answers: enrichedAnswers,
      metadata: {
        ...metadata,
        userAgent: req.headers['user-agent'],
        ipAddress: req.ip
      }
    });

    const newResponse = await response.save();
    res.status(201).json({
      message: form.settings?.confirmationMessage || 'Thank you for your submission!',
      responseId: newResponse._id
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/form/:formId', async (req, res) => {
  try {
    const { formId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    const responses = await Response.find({ formId })
      .sort({ submittedAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Response.countDocuments({ formId });

    res.json({
      responses,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const response = await Response.findById(req.params.id);
    if (!response) {
      return res.status(404).json({ message: 'Response not found' });
    }
    res.json(response);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const response = await Response.findById(req.params.id);
    if (!response) {
      return res.status(404).json({ message: 'Response not found' });
    }

    await response.deleteOne();
    res.json({ message: 'Response deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/form/:formId', async (req, res) => {
  try {
    const result = await Response.deleteMany({ formId: req.params.formId });
    res.json({ 
      message: 'All responses deleted successfully',
      deletedCount: result.deletedCount
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
