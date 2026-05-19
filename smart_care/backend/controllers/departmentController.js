const db = require('../config/db');

const getAll = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT d.*, COUNT(doc.doctor_id) as doctor_count
       FROM departments d LEFT JOIN doctors doc ON d.department_id = doc.department_id
       GROUP BY d.department_id ORDER BY d.department_name`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const create = async (req, res) => {
  try {
    const { department_name, description } = req.body;
    if (!department_name) return res.status(400).json({ message: 'Name required.' });
    const [result] = await db.query('INSERT INTO departments (department_name, description) VALUES (?, ?)', [department_name, description]);
    res.status(201).json({ message: 'Department created.', department_id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const update = async (req, res) => {
  try {
    const { department_name, description } = req.body;
    await db.query('UPDATE departments SET department_name=?, description=? WHERE department_id=?', [department_name, description, req.params.id]);
    res.json({ message: 'Department updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const remove = async (req, res) => {
  try {
    await db.query('DELETE FROM departments WHERE department_id = ?', [req.params.id]);
    res.json({ message: 'Department deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { getAll, create, update, remove };
