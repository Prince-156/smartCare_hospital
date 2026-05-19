const db = require('../config/db');

const getAll = async (req, res) => {
  try {
    const { search = '', page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const like = `%${search}%`;
    const [rows] = await db.query(
      `SELECT d.*, dep.department_name FROM doctors d
       LEFT JOIN departments dep ON d.department_id = dep.department_id
       WHERE d.full_name LIKE ? OR d.specialization LIKE ?
       ORDER BY d.created_at DESC LIMIT ? OFFSET ?`,
      [like, like, parseInt(limit), parseInt(offset)]
    );
    const [[{ total }]] = await db.query(
      'SELECT COUNT(*) as total FROM doctors WHERE full_name LIKE ? OR specialization LIKE ?', [like, like]
    );
    res.json({ data: rows, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const getOne = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT d.*, dep.department_name FROM doctors d LEFT JOIN departments dep ON d.department_id = dep.department_id WHERE d.doctor_id = ?',
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ message: 'Doctor not found.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const create = async (req, res) => {
  try {
    const { full_name, specialization, phone, email, department_id } = req.body;
    if (!full_name) return res.status(400).json({ message: 'Name required.' });
    const [result] = await db.query(
      'INSERT INTO doctors (full_name, specialization, phone, email, department_id) VALUES (?, ?, ?, ?, ?)',
      [full_name, specialization, phone, email, department_id]
    );
    res.status(201).json({ message: 'Doctor created.', doctor_id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const update = async (req, res) => {
  try {
    const { full_name, specialization, phone, email, department_id, is_available } = req.body;
    await db.query(
      'UPDATE doctors SET full_name=?, specialization=?, phone=?, email=?, department_id=?, is_available=? WHERE doctor_id=?',
      [full_name, specialization, phone, email, department_id, is_available, req.params.id]
    );
    res.json({ message: 'Doctor updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const remove = async (req, res) => {
  try {
    await db.query('DELETE FROM doctors WHERE doctor_id = ?', [req.params.id]);
    res.json({ message: 'Doctor deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { getAll, getOne, create, update, remove };
