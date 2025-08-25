// backend/config/env.js
// Safe typed environment variables with defaults where sensible.

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: process.env.PORT ? Number(process.env.PORT) : 5000,
  MONGO_URI: process.env.MONGO_URI,
  JWT_SECRET: process.env.JWT_SECRET || 'dev_jwt_secret_change_me',
  SESSION_SECRET: process.env.SESSION_SECRET || 'dev_session_secret_change_me',
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || '',
  
  PPLX_API_KEY: process.env.PPLX_API_KEY || '',
  PPLX_MODEL: process.env.PPLX_MODEL || 'sonar'
};
console.log('MONGO_URI =', process.env.MONGO_URI);
export default env;
