import { Pool } from "pg";

// Cache the pool on globalThis so warm serverless invocations (and dev hot
// reloads) reuse it instead of opening a new connection each time.
const globalForPg = globalThis as unknown as { bankPool?: Pool };

export const pool =
  globalForPg.bankPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: 3,
    idleTimeoutMillis: 10_000,
  });

globalForPg.bankPool = pool;

export async function query<T extends object = Record<string, unknown>>(
  text: string,
  params: unknown[] = []
): Promise<T[]> {
  const result = await pool.query(text, params);
  return result.rows as T[];
}
