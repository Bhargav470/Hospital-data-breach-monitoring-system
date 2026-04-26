const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function fixPasswords() {
  try {
    const db = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });

    const hash = await bcrypt.hash('admin123', 10);
    await db.execute('UPDATE users SET password_hash = ?', [hash]);
    console.log('Successfully updated all passwords to admin123');
    await db.end();
  } catch (err) {
    console.error('Error:', err.message);
  }
}

fixPasswords();
