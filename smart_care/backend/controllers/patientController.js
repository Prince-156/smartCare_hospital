const db = require('../config/db');

const getAll = async (req, res) => {
  try {
    const { search = '', page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const like = `%${search}%`;
    const [rows] = await db.query(
      'SELECT * FROM patients WHERE full_name LIKE ? OR phone LIKE ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [like, like, parseInt(limit), parseInt(offset)]
    );
    const [[{ total }]] = await db.query('SELECT COUNT(*) as total FROM patients WHERE full_name LIKE ? OR phone LIKE ?', [like, like]);
    res.json({ data: rows, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const getOne = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM patients WHERE patient_id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Patient not found.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const create = async (req, res) => {
  try {
    const { full_name, gender, date_of_birth, phone, address, blood_group, emergency_contact } = req.body;
    if (!full_name || !gender) return res.status(400).json({ message: 'Name and gender required.' });
    const [result] = await db.query(
      'INSERT INTO patients (full_name, gender, date_of_birth, phone, address, blood_group, emergency_contact) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [full_name, gender, date_of_birth, phone, address, blood_group, emergency_contact]
    );
    res.status(201).json({ message: 'Patient created.', patient_id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const update = async (req, res) => {
  try {
    const { full_name, gender, date_of_birth, phone, address, blood_group, emergency_contact } = req.body;
    await db.query(
      'UPDATE patients SET full_name=?, gender=?, date_of_birth=?, phone=?, address=?, blood_group=?, emergency_contact=? WHERE patient_id=?',
      [full_name, gender, date_of_birth, phone, address, blood_group, emergency_contact, req.params.id]
    );
    res.json({ message: 'Patient updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const remove = async (req, res) => {
  try {
    await db.query('DELETE FROM patients WHERE patient_id = ?', [req.params.id]);
    res.json({ message: 'Patient deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { getAll, getOne, create, update, remove };
