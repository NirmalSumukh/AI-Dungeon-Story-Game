// backend/controllers/gameController.js
// Core game flow controller: process player actions, call AI for narrative, and persist state.

import Player from '../models/player.js';
import Room from '../models/room.js';
import Item from '../models/item.js';
import { getNarrativeAndActionsPPLX } from '../services/perplexityService.js';
import { resolvePlayerAttack, resolveEnemyAttack, applyItemEffect } from '../services/combatService.js';
import { ensureEntranceMap, addRoom, moveToExisting } from '../services/mapService.js';

/**
 * Builds a strict system prompt to constrain AI output format and role.
 */
function buildSystemPrompt() {
  return `
You are the Narrative Engine for a dungeon crawler.
- Only write JSON with keys: description (string), actions (array of {key,label}), meta (object).
- Do NOT include code blocks or additional text.
- Provide cinematic but concise descriptions (max 120 words).
- Keep continuity based on provided state and action.
- NEVER kill the player or end the story arbitrarily; defer outcomes to game rules.
`.trim();
}

/**
 * Creates the user prompt from current state and player input.
 */
function buildUserPrompt({ player, lastAction }) {
  const state = {
    player_hp: player.hp,
    max_hp: player.maxHp,
    inventory: player.inventory,
    story_flags: player.storyFlags,
    location: player.location,
    mode: player.mode
  };

  return JSON.stringify({
    state,
    last_action: lastAction,
    instruction:
      'Describe the scene and propose exactly 3 next actions (unique keys, human-readable labels). Keep it dynamic and replayable.'
  });
}

/**
 * POST /api/game/start
 * Initializes game state for a logged-in player and returns the first scene.
 */
export async function startGame(req, res, next) {
  try {
    const player = await Player.findById(req.user.id);
    if (!player) return res.status(404).json({ error: 'Player not found' });

    // Initialize baseline stats and map
    player.hp = player.maxHp || 100;
    player.inventory = ['Sword', 'Healing Potion'];
    player.storyFlags = [];
    player.location = 'entrance';
    player.mode = 'treasure';
    player.dungeonMap = ensureEntranceMap(player.dungeonMap);

    // Ask AI for the entrance narrative
    const systemPrompt = buildSystemPrompt();
    const userPrompt = buildUserPrompt({ player, lastAction: 'start' });

    const ai = await getNarrativeAndActionsPPLX({ systemPrompt, userPrompt });

    // Persist a Room record for entrance
    await Room.findOneAndUpdate(
      { roomId: 'entrance' },
      {
        roomId: 'entrance',
        description: ai.description || 'A dark entrance looms ahead.',
        actions: ai.actions || [],
        meta: ai.meta || {}
      },
      { upsert: true, new: true }
    );

    await player.save();

    return res.json({
      roomId: 'entrance',
      description: ai.description,
      actions: ai.actions,
      player: {
        hp: player.hp,
        inventory: player.inventory,
        flags: player.storyFlags,
        location: player.location
      }
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/game/action
 * Processes a chosen action key: movement, combat, item usage, etc.
 * Body: { actionKey: string }
 */
export async function processAction(req, res, next) {
  try {
    const { actionKey } = req.body;
    if (!actionKey) return res.status(400).json({ error: 'actionKey required' });

    const player = await Player.findById(req.user.id);
    if (!player) return res.status(404).json({ error: 'Player not found' });

    // Ensure map exists
    player.dungeonMap = ensureEntranceMap(player.dungeonMap);
    const map = player.dungeonMap;
    const currentRoomId = map.current;

    // Load current room for context
    const currentRoom = await Room.findOne({ roomId: currentRoomId });

    // Handle some deterministic actions locally
    if (actionKey === 'use_potion') {
      // Find item mechanics
      const potion = await Item.findOne({ key: 'healing_potion' });
      const itemMeta = potion || { key: 'healing_potion', effects: { heal: 25 } };
      // Apply effect to player
      player.inventory = player.inventory.filter((i) => i !== 'Healing Potion');
      applyItemEffect(player, itemMeta);
    }

    // Example combat trigger by convention (your UI can set this key)
    if (actionKey === 'attack') {
      // Enemy template (could be from meta in Room or spawned)
      const enemy = { name: 'Goblin', hp: 15, atk: 8, def: 4 };

      // Player attacks
      const { enemy: afterPlayer, dmg: pdmg } = resolvePlayerAttack({ player, enemy });

      let combatLog = [`Player attacks ${enemy.name} for ${pdmg} damage.`];

      // If enemy survives, retaliate
      if (afterPlayer.hp > 0) {
        const { player: afterEnemy, dmg: edmg } = resolveEnemyAttack({ player, enemy: afterPlayer });
        combatLog.push(`${enemy.name} hits back for ${edmg} damage.`);
        player.hp = afterEnemy.hp;
      }

      // Check defeat conditions (game over handled by controller)
      if (player.hp <= 0) {
        await player.save();
        return res.json({
          description: 'As the blow lands, darkness takes you. Your journey ends here.',
          actions: [],
          player: { hp: player.hp, inventory: player.inventory, flags: player.storyFlags, location: player.location },
          combatLog
        });
      }
    }

    // Movement: if exit exists, move; else generate new room and connect
    let moved = moveToExisting(map, { fromRoomId: currentRoomId, actionKey });

    if (!moved) {
      // Create a new room for this unexplored action
      const addRes = addRoom(map, { fromRoomId: currentRoomId, actionKey });
      moved = { map: addRes.map, roomId: addRes.newRoomId };
    }

    // Load or create target room narrative with AI
    let targetRoom = await Room.findOne({ roomId: map.current });

    if (!targetRoom) {
      const systemPrompt = buildSystemPrompt();
      const userPrompt = buildUserPrompt({ player, lastAction: actionKey });

      const ai = await getNarrativeAndActionsPPLX({ systemPrompt, userPrompt });

      targetRoom = await Room.create({
        roomId: map.current,
        description: ai.description || 'You proceed cautiously.',
        actions: ai.actions || [],
        meta: ai.meta || {}
      });
    }

    // Update player state continuity
    player.location = map.current;
    player.dungeonMap = map;

    // Persist changes
    await player.save();

    return res.json({
      roomId: targetRoom.roomId,
      description: targetRoom.description,
      actions: targetRoom.actions,
      player: {
        hp: player.hp,
        inventory: player.inventory,
        flags: player.storyFlags,
        location: player.location
      }
    });
  } catch (err) {
    return next(err);
  }
}
