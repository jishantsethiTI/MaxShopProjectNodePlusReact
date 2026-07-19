/**
 * MySQL connection pool for the whole app.
 *
 * A pool (not a single Connection) is created once here and imported
 * wherever a query is needed (see models/product.ts). Pools hand out one
 * of several already-open connections per query instead of opening a new
 * TCP connection to MySQL on every request, which is both faster and
 * avoids exhausting MySQL's max-connections limit under load.
 *
 * Credentials come from environment variables (see .env, loaded below),
 * not hardcoded here — that's what keeps this file safe to commit and
 * push to a public repo. Copy .env.example to .env and fill in your own
 * local MySQL password to run this project yourself.
//  */
// import 'dotenv/config';
// import mysql from 'mysql2/promise';

// const pool = mysql.createPool({
//   host: process.env.DB_HOST,
//   user: process.env.DB_USER,
//   password: process.env.DB_PASSWORD,
//   database: process.env.DB_NAME,
//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0,
// });

// export default pool;
//