// backend/models/room.js
// Room model: persists AI-generated rooms so a single run is reproducible.

import mongoose from 'mongoose';

const actionSchema = new mongoose.Schema(
  {
    key: { type: String, required: true }, // e.g., "open_door"
    label: { type: String, required: true } // e.g., "Open the rusty door"
  },
  { _id: false }
);

const roomSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },
    actions: { type: [actionSchema], default: [] },
    // Edges to adjacent rooms (graph representation)
    exits: {
      type: [
        {
          actionKey: String,
          to: String // roomId
        }
      ],
      default: []
    },
    // Any metadata for puzzles, encounters, etc.
    meta: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

const Room = mongoose.model('Room', roomSchema);
export default Room;
