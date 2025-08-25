// backend/routes/game.js
// Game routes protected by JWT.

import { Router } from 'express';
import { authenticateJWT } from '../middleware/auth.js';
import { startGame, processAction } from '../controllers/gameController.js';

const router = Router();

router.post('/start', authenticateJWT, startGame);
router.post('/action', authenticateJWT, processAction);

export default router;
