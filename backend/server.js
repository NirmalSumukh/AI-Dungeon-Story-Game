// backend/server.js
import path from 'path';
import { fileURLToPath } from 'url';
import { config as loadEnv } from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('CWD:', process.cwd());
console.log('Attempting to load .env from', path.join(__dirname, '.env'));
loadEnv({ path: path.join(__dirname, '.env') });

// Debug prints
console.log('MONGO_URI (post-dotenv):', process.env.MONGO_URI);

if (!process.env.MONGO_URI) {
  console.error('MONGO_URI missing AFTER dotenv load. Check backend/.env location and contents.');
  process.exit(1);
}

import http from 'http';

// IMPORTANT: import app only after dotenv is loaded and verified
const { default: app } = await import('./app.js');

// Read PORT from process.env directly (avoid early env object capture)
const PORT = process.env.PORT ? Number(process.env.PORT) : 5000;

const server = http.createServer(app);
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});

// graceful shutdown
const shutdown = () => {
  console.log('Shutting down server...');
  server.close(() => {
    console.log('Server closed.');
    process.exit(0);
  });
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
