const express = require('express');
const router = express.Router();
const Response = require('../models/Response');
const Form = require('../models/Form');

router.get('/form/:formId', async (req, res) => {
  try {
    const { formId } = req.params;

    const form = await Form.findById(formId);
    if (!form) {
      return res.status(404).json({ message: 'Form not found' });
    }

    const responses = await Response.find({ formId });

    const analytics = {
      formId,
      formTitle: form.title,
      totalResponses: responses.length,
      responsesByDate: {},
      fieldAnalytics: {},
      averageCompletionTime: 0
    };

    form.fields.forEach(field => {
      analytics.fieldAnalytics[field.id] = {
        fieldId: field.id,
        label: field.label,
        type: field.type,
        responses: 0,
        data: {}
      };
    });

    let totalCompletionTime = 0;
    let completionTimeCount = 0;

    responses.forEach(response => {
      const date = response.submittedAt.toISOString().split('T')[0];
      analytics.responsesByDate[date] = (analytics.responsesByDate[date] || 0) + 1;

      if (response.metadata?.completionTime) {
        totalCompletionTime += response.metadata.completionTime;
        completionTimeCount++;
      }

      response.answers.forEach(answer => {
        const fieldAnalytic = analytics.fieldAnalytics[answer.fieldId];
        if (!fieldAnalytic) return;

        fieldAnalytic.responses++;

        switch (answer.fieldType) {
          case 'select':
          case 'radio':
            fieldAnalytic.data[answer.value] = (fieldAnalytic.data[answer.value] || 0) + 1;
            break;

          case 'checkbox':
            if (Array.isArray(answer.value)) {
              answer.value.forEach(val => {
                fieldAnalytic.data[val] = (fieldAnalytic.data[val] || 0) + 1;
              });
            }
            break;

          case 'rating':
          case 'number':
            if (!fieldAnalytic.data.values) {
              fieldAnalytic.data.values = [];
            }
            fieldAnalytic.data.values.push(Number(answer.value));
            break;

          case 'text':
          case 'textarea':
            if (!fieldAnalytic.data.responses) {
              fieldAnalytic.data.responses = [];
            }
            fieldAnalytic.data.responses.push(answer.value);
            break;

          default:
            if (!fieldAnalytic.data.responses) {
              fieldAnalytic.data.responses = [];
            }
            fieldAnalytic.data.responses.push(answer.value);
        }
      });
    });

    Object.values(analytics.fieldAnalytics).forEach(field => {
      if (field.data.values && field.data.values.length > 0) {
        const values = field.data.values;
        field.data.statistics = {
          min: Math.min(...values),
          max: Math.max(...values),
          average: values.reduce((a, b) => a + b, 0) / values.length,
          median: values.sort((a, b) => a - b)[Math.floor(values.length / 2)],
          count: values.length
        };
        if (field.type === 'rating') {
          field.data.distribution = {};
          values.forEach(val => {
            field.data.distribution[val] = (field.data.distribution[val] || 0) + 1;
          });
        }
      }
    });

    if (completionTimeCount > 0) {
      analytics.averageCompletionTime = Math.round(totalCompletionTime / completionTimeCount);
    }

    analytics.responsesTrend = Object.entries(analytics.responsesByDate)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    res.json(analytics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/summary', async (req, res) => {
  try {
    const forms = await Form.find();
    const summary = await Promise.all(
      forms.map(async (form) => {
        const responseCount = await Response.countDocuments({ formId: form._id });
        const latestResponse = await Response.findOne({ formId: form._id })
          .sort({ submittedAt: -1 });

        return {
          formId: form._id,
          title: form.title,
          isPublished: form.isPublished,
          totalResponses: responseCount,
          lastResponseAt: latestResponse?.submittedAt || null,
          createdAt: form.createdAt
        };
      })
    );

    res.json({
      totalForms: forms.length,
      publishedForms: forms.filter(f => f.isPublished).length,
      totalResponses: summary.reduce((acc, f) => acc + f.totalResponses, 0),
      forms: summary
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Export responses as CSV
router.get('/form/:formId/export', async (req, res) => {
  try {
    const { formId } = req.params;

    const form = await Form.findById(formId);
    if (!form) {
      return res.status(404).json({ message: 'Form not found' });
    }

    const responses = await Response.find({ formId }).sort({ submittedAt: -1 });

    const headers = ['Response ID', 'Submitted At', ...form.fields.map(f => f.label)];
    
    const rows = responses.map(response => {
      const row = [response._id.toString(), response.submittedAt.toISOString()];
      
      form.fields.forEach(field => {
        const answer = response.answers.find(a => a.fieldId === field.id);
        let value = answer?.value || '';
        
        if (Array.isArray(value)) {
          value = value.join('; ');
        }
        
        if (typeof value === 'string') {
          value = value.replace(/"/g, '""');
          if (value.includes(',') || value.includes('\n')) {
            value = `"${value}"`;
          }
        }
        
        row.push(value);
      });
      
      return row;
    });

    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${form.title}-responses.csv"`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
