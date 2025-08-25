// backend/services/openaiService.js
// Encapsulates AI calls. Only prompts and controlled state summary are sent.

import axios from 'axios';
import env from '../config/env.js';

/**
 * Get narrative and actions from the AI model.
 * The model should respond in a controlled JSON schema to keep parsing reliable.
 * You can evolve the prompt macro here without touching controllers.
 */
export async function getNarrativeAndActions({ systemPrompt, userPrompt }) {
  if (!env.OPENAI_API_KEY) {
    // In development without API key, return a stubbed narrative.
    return {
      description:
        'You stand at the moss-covered entrance of a forgotten dungeon. A chill runs down your spine.',
      actions: [
        { key: 'enter', label: 'Step into the darkness' },
        { key: 'inspect', label: 'Inspect the carved runes' },
        { key: 'leave', label: 'Retreat to safety' }
      ],
      meta: { encounter: null }
    };
  }

  const payload = {
    model: 'gpt-4o-mini', // pick a cost-effective, fast model variant
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ],
    temperature: 0.9
  };

  const headers = {
    Authorization: `Bearer ${env.OPENAI_API_KEY}`
  };

  const { data } = await axios.post(
    'https://api.openai.com/v1/chat/completions',
    payload,
    { headers }
  );

  const content = data?.choices?.[0]?.message?.content || '';

  // Expect model to return JSON; if not, attempt a safe parse fallback.
  try {
    const parsed = JSON.parse(content);
    return parsed;
  } catch {
    // Fallback if the model responded with text; wrap in simple structure.
    return {
      description: content,
      actions: [],
      meta: {}
    };
  }
}
