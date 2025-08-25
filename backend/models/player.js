// backend/models/player.js
// Player model: stores auth basics and entire game state snapshot.

import mongoose from 'mongoose';

const playerSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },

    // Core stats
    hp: { type: Number, default: 100, min: 0 },
    maxHp: { type: Number, default: 100 },

    // Inventory as array of item IDs or simple names to start
    inventory: [{ type: String, default: [] }],

    // Story consistency flags toggled by events/choices
    storyFlags: [{ type: String, default: [] }],

    // Current location key (e.g., room ID)
    location: { type: String, default: 'entrance' },

    // Explored dungeon map (graph-like object)
    // store as flexible structure early; evolve to normalized graph later
    dungeonMap: { type: mongoose.Schema.Types.Mixed, default: {} },

    // Mode: "survival" | "treasure" | etc.
    mode: { type: String, default: 'treasure' }
  },
  { timestamps: true }
);

const Player = mongoose.model('Player', playerSchema);
export default Player;
