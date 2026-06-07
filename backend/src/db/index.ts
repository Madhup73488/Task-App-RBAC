import { Pool } from 'pg';
import env from '../config/env';

/**
 * Parses a PostgreSQL connection string that may contain special characters
 * (including @, #, $, !, & etc.) in the password — which break the standard
 * URL constructor. Splits on the LAST @ to correctly separate credentials
 * from the host section.
 */
function parseConnectionString(connectionString: string) {
  const withoutProtocol = connectionString.replace(/^(postgresql|postgres):\/\//, '');
  const lastAt = withoutProtocol.lastIndexOf('@');

  if (lastAt === -1) {
    throw new Error('Invalid DATABASE_URL: missing @ separator');
  }

  const credentials = withoutProtocol.substring(0, lastAt);
  const hostPart = withoutProtocol.substring(lastAt + 1);

  const colonIdx = credentials.indexOf(':');
  const user = credentials.substring(0, colonIdx);
  const password = credentials.substring(colonIdx + 1);

  const slashIdx = hostPart.indexOf('/');
  const hostAndPort = slashIdx !== -1 ? hostPart.substring(0, slashIdx) : hostPart;
  const database = slashIdx !== -1 ? hostPart.substring(slashIdx + 1) : 'postgres';

  const portIdx = hostAndPort.lastIndexOf(':');
  const host = portIdx !== -1 ? hostAndPort.substring(0, portIdx) : hostAndPort;
  const port = portIdx !== -1 ? parseInt(hostAndPort.substring(portIdx + 1), 10) : 5432;

  return { user, password, host, port, database };
}

const isSupabase = env.DATABASE_URL.includes('supabase');

const pool = new Pool({
  ...parseConnectionString(env.DATABASE_URL),
  ssl: isSupabase ? { rejectUnauthorized: false } : false,
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err);
});

export default pool;
