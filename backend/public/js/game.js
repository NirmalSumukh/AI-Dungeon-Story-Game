// backend/public/js/game.js
// Front-end handler for starting game and processing actions in the EJS game page.

const logEl = document.querySelector('#log');
const sceneEl = document.querySelector('#scene');
const actionsEl = document.querySelector('#actions');
const statsEl = document.querySelector('#stats');

function renderScene(payload) {
  try {
    // Debug: inspect payload in console for the first few calls
    console.debug('renderScene payload:', payload);

    const description = String(payload?.description || '...');
    const actions = Array.isArray(payload?.actions) ? payload.actions : [];
    const player = payload?.player || {};

    sceneEl.textContent = description;

    actionsEl.innerHTML = '';
    actions.forEach((a) => {
      if (!a || !a.key || !a.label) return;
      const btn = document.createElement('button');
      btn.className = 'btn action-btn';
      btn.textContent = a.label;
      btn.dataset.key = a.key;
      actionsEl.appendChild(btn);
    });

    statsEl.textContent = `HP: ${player.hp ?? '?'} | Location: ${player.location ?? '?'} | Inventory: ${(player.inventory || []).join(', ')}`;
  } catch (e) {
    appendLog(`Render error: ${e.message}`);
    console.error('Render error:', e, payload);
  }
}


function appendLog(text) {
  const p = document.createElement('p');
  p.textContent = text;
  logEl.appendChild(p);
  logEl.scrollTop = logEl.scrollHeight;
}

async function startGame() {
  try {
    appendLog('Starting new adventure...');
    const data = await window.AIStoryAPI.api('/api/game/start', { method: 'POST' });
    renderScene(data);
  } catch (err) {
    appendLog(`Error: ${err.message}`);
  }
}

async function onActionClick(e) {
  const key = e.target?.dataset?.key;
  if (!key) return;

  try {
    appendLog(`> ${e.target.textContent}`);
    const data = await window.AIStoryAPI.api('/api/game/action', {
      method: 'POST',
      body: JSON.stringify({ actionKey: key })
    });
    renderScene(data);
  } catch (err) {
    appendLog(`Error: ${err.message}`);
  }
}

// Event bindings
document.addEventListener('DOMContentLoaded', () => {
  const startBtn = document.querySelector('#startBtn');
  if (startBtn) startBtn.addEventListener('click', startGame);

  actionsEl.addEventListener('click', onActionClick);
});
