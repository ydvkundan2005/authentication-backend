import 'dotenv/config';
import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  supportBigNumbers: true,
  bigNumberStrings: true,
  enableKeepAlive: true,
  charset: 'utf8mb4',

  // Enable TLS for hosted TiDB Cloud connections.
  ssl: process.env.DB_SSL === 'true'
    ? { minVersion: 'TLSv1.2' }
    : undefined,
});

export async function verifyDatabaseConnection() {
  const [rows] = await pool.query('SELECT 1 AS connected');
  return rows[0].connected === 1;
}

export default pool;
