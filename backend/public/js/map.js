// backend/public/js/map.js
// Simple mini-map placeholder. Extend with canvas/SVG later.

const mapContainer = document.querySelector('#miniMap');

export function renderMiniMap(dungeonMap) {
  if (!mapContainer) return;
  mapContainer.innerHTML = '';

  if (!dungeonMap?.rooms) {
    mapContainer.textContent = 'Map will appear as you explore.';
    return;
  }

  // Very basic text map: list of rooms and exits
  const pre = document.createElement('pre');
  const lines = ['Rooms:'];
  Object.values(dungeonMap.rooms).forEach((room) => {
    const exits = (room.exits || []).map((e) => `${e.actionKey} -> ${e.to}`).join(', ');
    lines.push(`- ${room.roomId} | ${exits}`);
  });
  pre.textContent = lines.join('\n');
  mapContainer.appendChild(pre);
}
