const express = require('express');
const router = express.Router();
const Form = require('../models/Form');
const { v4: uuidv4 } = require('uuid');

router.get('/', async (req, res) => {
  try {
    const forms = await Form.find().sort({ updatedAt: -1 });
    res.json(forms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const form = await Form.findById(req.params.id);
    if (!form) {
      return res.status(404).json({ message: 'Form not found' });
    }
    res.json(form);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/share/:shareableLink', async (req, res) => {
  try {
    const form = await Form.findOne({ 
      shareableLink: req.params.shareableLink,
      isPublished: true 
    });
    if (!form) {
      return res.status(404).json({ message: 'Form not found or not published' });
    }
    res.json(form);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const form = new Form({
      title: req.body.title || 'Untitled Form',
      description: req.body.description || '',
      purpose: req.body.purpose || '',
      fields: req.body.fields || [],
      settings: req.body.settings || {}
    });

    const newForm = await form.save();
    res.status(201).json(newForm);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const form = await Form.findById(req.params.id);
    if (!form) {
      return res.status(404).json({ message: 'Form not found' });
    }

    if (req.body.title !== undefined) form.title = req.body.title;
    if (req.body.description !== undefined) form.description = req.body.description;
    if (req.body.purpose !== undefined) form.purpose = req.body.purpose;
    if (req.body.fields !== undefined) form.fields = req.body.fields;
    if (req.body.isPublished !== undefined) form.isPublished = req.body.isPublished;
    if (req.body.settings !== undefined) form.settings = { ...form.settings, ...req.body.settings };

    const updatedForm = await form.save();
    res.json(updatedForm);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.post('/:id/publish', async (req, res) => {
  try {
    const form = await Form.findById(req.params.id);
    if (!form) {
      return res.status(404).json({ message: 'Form not found' });
    }

    if (!form.shareableLink) {
      form.shareableLink = uuidv4();
    }
    form.isPublished = true;

    const updatedForm = await form.save();
    res.json({
      ...updatedForm.toObject(),
      shareUrl: `/form/${form.shareableLink}`
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.post('/:id/unpublish', async (req, res) => {
  try {
    const form = await Form.findById(req.params.id);
    if (!form) {
      return res.status(404).json({ message: 'Form not found' });
    }

    form.isPublished = false;
    const updatedForm = await form.save();
    res.json(updatedForm);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const form = await Form.findById(req.params.id);
    if (!form) {
      return res.status(404).json({ message: 'Form not found' });
    }

    await form.deleteOne();
    res.json({ message: 'Form deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:id/duplicate', async (req, res) => {
  try {
    const originalForm = await Form.findById(req.params.id);
    if (!originalForm) {
      return res.status(404).json({ message: 'Form not found' });
    }

    const duplicatedForm = new Form({
      title: `${originalForm.title} (Copy)`,
      description: originalForm.description,
      purpose: originalForm.purpose,
      fields: originalForm.fields.map(field => ({
        ...field.toObject(),
        id: uuidv4()
      })),
      settings: originalForm.settings,
      isPublished: false
    });

    const newForm = await duplicatedForm.save();
    res.status(201).json(newForm);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
