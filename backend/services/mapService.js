// backend/services/mapService.js
// Graph utilities for storing and navigating rooms.

import { v4 as uuid } from 'uuid';

/**
 * Initialize a new dungeon graph with an entrance room.
 */
export function ensureEntranceMap(dungeonMap) {
  const map = dungeonMap || {};
  if (!map.rooms) map.rooms = {};
  if (!map.start) {
    const startId = 'entrance';
    map.start = startId;
    map.current = startId;
    map.rooms[startId] = {
      roomId: startId,
      exits: [] // to be filled as the player explores
    };
  }
  if (!map.current) map.current = map.start;
  return map;
}

/**
 * Add a new room node and connect from current via actionKey.
 */
export function addRoom(map, { fromRoomId, actionKey }) {
  const newRoomId = uuid();
  map.rooms[newRoomId] = {
    roomId: newRoomId,
    exits: []
  };
  map.rooms[fromRoomId].exits.push({ actionKey, to: newRoomId });
  map.current = newRoomId;
  return { map, newRoomId };
}

/**
 * Move to an existing connected room via actionKey.
 */
export function moveToExisting(map, { fromRoomId, actionKey }) {
  const exit = (map.rooms[fromRoomId]?.exits || []).find((e) => e.actionKey === actionKey);
  if (!exit) return null;
  map.current = exit.to;
  return { map, roomId: exit.to };
}
