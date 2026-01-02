const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  fieldId: {
    type: String,
    required: true
  },
  fieldLabel: String,
  fieldType: String,
  value: mongoose.Schema.Types.Mixed
});

const responseSchema = new mongoose.Schema({
  formId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Form',
    required: true
  },
  answers: [answerSchema],
  submittedAt: {
    type: Date,
    default: Date.now
  },
  metadata: {
    userAgent: String,
    ipAddress: String,
    completionTime: Number
  }
});

responseSchema.index({ formId: 1, submittedAt: -1 });

module.exports = mongoose.model('Response', responseSchema);
