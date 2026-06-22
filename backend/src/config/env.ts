import dotenv from 'dotenv';

dotenv.config();

const env = {
  PORT: process.env.PORT || 5000,
  DATABASE_URL: process.env.DATABASE_URL || '',
  JWT_SECRET: process.env.JWT_SECRET || 'fallback_secret',
  RESEND_API_KEY: process.env.RESEND_API_KEY || '',
  BREVO_API_KEY: process.env.BREVO_API_KEY || '',
  EMAIL_FROM: process.env.EMAIL_FROM || 'no-reply@example.com',
  EMAIL_SENDER_NAME: process.env.EMAIL_SENDER_NAME || 'Project Management',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
};

if (!env.DATABASE_URL) {
  console.warn('Warning: DATABASE_URL is not set');
}

export default env;
