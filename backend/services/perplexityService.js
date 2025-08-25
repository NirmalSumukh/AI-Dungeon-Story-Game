// backend/services/perplexityService.js
// Perplexity Messages API integration with strict JSON response contract.
// Docs: https://docs.perplexity.ai/api-reference/messages

import axios from 'axios';
import env from '../config/env.js';

// Local dev stub if API key missing or rate-limited
function stubNarrative(message = 'You stand at the moss-covered entrance of a forgotten dungeon. A chill runs down your spine.') {
  return {
    description: message,
    actions: [
      { key: 'enter', label: 'Step into the darkness' },
      { key: 'inspect', label: 'Inspect the carved runes' },
      { key: 'leave', label: 'Retreat to safety' }
    ],
    meta: { encounter: null }
  };
}

// Ensure the model prompts return strict JSON (no code fences)
function buildSystemPrompt() {
  return `
You are the Narrative Engine for a dungeon crawler.

RESPONSE FORMAT RULES:
- Output ONLY JSON (no prose, no code fences).
- Keys: description (string), actions (array of {key,label}), meta (object).
- Description: <=120 words, cinematic but concise.
- Actions: exactly 3 unique, actionable choices.
- NEVER kill the player or end the story; outcomes are decided by game rules.
- Maintain continuity from provided state and last_action.
`.trim();
}

export async function getNarrativeAndActionsPPLX({ systemPrompt, userPrompt }) {
  // Fallback if key missing
  if (!env.PPLX_API_KEY) {
    return stubNarrative();
  }

  const url = 'https://api.perplexity.ai/chat/completions';

  // Perplexity uses a "messages" format (similar to OpenAI) but with model at top-level
  const payload = {
    model: env.PPLX_MODEL || 'sonar',
    temperature: 0.9,
    // Optional: reduce cost/latency by disabling web mode
    // "return_images": false, "search_domain_filter": [], "top_p": 1
    messages: [
      { role: 'system', content: systemPrompt || buildSystemPrompt() },
      { role: 'user', content: userPrompt }
    ]
  };

  const headers = {
    Authorization: `Bearer ${env.PPLX_API_KEY}`,
    'Content-Type': 'application/json'
  };

  try {
    const { data } = await axios.post(url, payload, { headers });
    // Perplexity returns an array of choices; each choice has a "message"
    const content = data?.choices?.[0]?.message?.content || '';

    try {
      // Expect strict JSON output
      const parsed = JSON.parse(content);
      // Normalize structure
      return {
        description: String(parsed.description || ''),
        actions: Array.isArray(parsed.actions) ? parsed.actions : [],
        meta: parsed.meta || {}
      };
    } catch {
      // If model violated JSON, return wrapped text
      return {
        description: content,
        actions: [],
        meta: {}
      };
    }
  } catch (err) {
    // ⬇️ NEW — print the root cause so you see why the stub fires
    console.error('[PPLX ERROR]',
      err?.response?.status,
      err?.response?.data || err.message
    );

    const status = err?.response?.status;
    // Graceful fallback for rate-limit or account issues
    if (status === 429 || status === 402 || status === 403) {
      return stubNarrative('The dungeon grows quiet as external whispers fade. Try again shortly.');
    }
    // Network / other error fallback
    return stubNarrative('The narrative engine flickers. You steady your breath and refocus.');
  }
}
