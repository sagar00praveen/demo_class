const mysql = require('mysql2/promise');
require('dotenv').config();

let pool;

const initDB = async () => {
  try {
    // 1. Connect without a database to create it if it doesn't exist
    const connection = await mysql.createConnection({
      user: process.env.DB_USER,
      host: process.env.DB_HOST,
      password: process.env.DB_PASSWORD,
      port: process.env.DB_PORT,
    });
    
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\`;`);
    console.log(`Database ${process.env.DB_NAME} created or already exists.`);
    await connection.end();

    // 2. Create a pool that connects to the specific database
    pool = mysql.createPool({
      user: process.env.DB_USER,
      host: process.env.DB_HOST,
      database: process.env.DB_NAME,
      password: process.env.DB_PASSWORD,
      port: process.env.DB_PORT,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // 3. Create the users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('Database initialized: users table ready.');
  } catch (err) {
    console.error('Error initializing database:', err);
  }
};

initDB();

module.exports = {
  query: async (text, params) => {
    if (!pool) {
      throw new Error("Database pool is not initialized yet.");
    }
    const [rows, fields] = await pool.query(text, params);
    return { rows, fields };
  },
};
