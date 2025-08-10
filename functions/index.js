const functions = require('firebase-functions');
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

const OPENAI_KEY = (functions.config() && functions.config().openai && functions.config().openai.key) || process.env.OPENAI_API_KEY;
const MODEL = process.env.OPENAI_MODEL || 'gpt-5'; // default to gpt-5 as requested

app.post('/openai-proxy', async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) return res.status(400).json({ error: 'No prompt provided' });
  if (!OPENAI_KEY) return res.status(500).json({ error: 'OpenAI key not configured in functions config' });

  try {
    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_KEY}`
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 800
      })
    });
    const json = await r.json();
    return res.json(json);
  } catch (err) {
    console.error('OpenAI request failed', err);
    return res.status(500).json({ error: 'OpenAI request failed', detail: String(err) });
  }
});

exports.api = functions.https.onRequest(app);
