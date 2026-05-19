const bcrypt = require('bcryptjs');
const db = require('../config/db');

const getAll = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT user_id, full_name, email, role, is_active, created_at FROM users ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const create = async (req, res) => {
  try {
    const { full_name, email, password, role } = req.body;
    if (!full_name || !email || !password) return res.status(400).json({ message: 'All fields required.' });
    const [existing] = await db.query('SELECT user_id FROM users WHERE email=?', [email]);
    if (existing.length) return res.status(409).json({ message: 'Email already exists.' });
    const hashed = await bcrypt.hash(password, 10);
    const [result] = await db.query('INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)', [full_name, email, hashed, role || 'receptionist']);
    res.status(201).json({ message: 'User created.', user_id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const update = async (req, res) => {
  try {
    const { full_name, email, role, is_active, password } = req.body;
    if (password) {
      const hashed = await bcrypt.hash(password, 10);
      await db.query('UPDATE users SET full_name=?, email=?, role=?, is_active=?, password=? WHERE user_id=?', [full_name, email, role, is_active, hashed, req.params.id]);
    } else {
      await db.query('UPDATE users SET full_name=?, email=?, role=?, is_active=? WHERE user_id=?', [full_name, email, role, is_active, req.params.id]);
    }
    res.json({ message: 'User updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const remove = async (req, res) => {
  try {
    if (req.params.id == req.user.user_id) return res.status(400).json({ message: 'Cannot delete yourself.' });
    await db.query('DELETE FROM users WHERE user_id=?', [req.params.id]);
    res.json({ message: 'User deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { getAll, create, update, remove };
