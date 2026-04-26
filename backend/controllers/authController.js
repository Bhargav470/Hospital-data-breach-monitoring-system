const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    if (!rows.length) return res.status(401).json({ message: 'Invalid credentials' });
    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });
    const token = jwt.sign(
      { id: user.user_id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );
    res.json({ token, role: user.role, email: user.email });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.register = async (req, res) => {
  const { email, password, role, person_id } = req.body;
  const hash = await bcrypt.hash(password, 10);
  try {
    await db.execute(
      'INSERT INTO users (email, password_hash, role, person_id) VALUES (?,?,?,?)',
      [email, hash, role, person_id]
    );
    res.json({ message: 'User created' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};