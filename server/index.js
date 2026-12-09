import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { runEventPlanner } from './agents/orchestrator.js';
import { supabase, saveEventPlan, getRecentEventPlans, initializeDatabase } from './utils/supabase-client.js';
import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());
app.use(express.static(join(__dirname, '../client/dist')));

// Initialize database on startup
initializeDatabase();

app.post('/api/plan', async (req, res) => {
  try {
    const { eventType, date, budget, guestCount } = req.body;

    if (!eventType || !date || !budget || !guestCount) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: eventType, date, budget, guestCount',
      });
    }

    const input = {
      eventType: String(eventType).trim(),
      date: String(date).trim(),
      budget: Number(budget),
      guestCount: Number(guestCount),
    };

    if (input.budget <= 0 || input.guestCount <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Budget and guest count must be positive numbers',
      });
    }

    const result = await runEventPlanner(input);

    // Save to Supabase if available
    if (supabase && result.success) {
      const saveResult = await saveEventPlan(input, result);
      if (saveResult.error) {
        console.warn('Failed to save event plan to Supabase:', saveResult.error.message);
      } else {
        result.savedId = saveResult.data.id;
      }
    }

    res.json(result);
  } catch (error) {
    console.error('API Error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error',
    });
  }
});

// New endpoint to get recent event plans
app.get('/api/plans', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    const { data, error } = await getRecentEventPlans(limit);

    if (error) {
      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }

    res.json({ success: true, plans: data });
  } catch (error) {
    console.error('API Error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error',
    });
  }
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    supabase: supabase ? 'connected' : 'not configured'
  });
});

app.get('*', (req, res) => {
  res.sendFile(join(__dirname, '../client/dist/index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});