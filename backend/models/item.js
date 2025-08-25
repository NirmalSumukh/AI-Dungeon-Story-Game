// backend/models/item.js
// Item model: defines deterministic mechanics. AI may describe items, not change effects.

import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, index: true }, // "healing_potion"
    name: { type: String, required: true }, // "Healing Potion"
    description: { type: String, default: '' },
    type: {
      type: String,
      enum: ['consumable', 'weapon', 'armor', 'quest', 'misc'],
      default: 'misc'
    },
    // Mechanics encoded deterministically
    effects: {
      type: mongoose.Schema.Types.Mixed,
      default: {} // e.g., { heal: 25 } or { atkBonus: 2 }
    }
  },
  { timestamps: true }
);

const Item = mongoose.model('Item', itemSchema);
export default Item;
