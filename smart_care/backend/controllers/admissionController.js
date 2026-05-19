const db = require('../config/db');

const getAll = async (req, res) => {
  try {
    const { search = '', page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const like = `%${search}%`;
    const [rows] = await db.query(
      `SELECT a.*, p.full_name as patient_name FROM admissions a
       JOIN patients p ON a.patient_id = p.patient_id
       WHERE p.full_name LIKE ? OR a.room_number LIKE ?
       ORDER BY a.admission_date DESC LIMIT ? OFFSET ?`,
      [like, like, parseInt(limit), parseInt(offset)]
    );
    const [[{ total }]] = await db.query(
      'SELECT COUNT(*) as total FROM admissions a JOIN patients p ON a.patient_id=p.patient_id WHERE p.full_name LIKE ? OR a.room_number LIKE ?',
      [like, like]
    );
    res.json({ data: rows, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const create = async (req, res) => {
  try {
    const { patient_id, room_number, admission_date, notes } = req.body;
    if (!patient_id || !admission_date) return res.status(400).json({ message: 'Required fields missing.' });
    const [result] = await db.query(
      'INSERT INTO admissions (patient_id, room_number, admission_date, notes) VALUES (?, ?, ?, ?)',
      [patient_id, room_number, admission_date, notes]
    );
    res.status(201).json({ message: 'Admission created.', admission_id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const update = async (req, res) => {
  try {
    const { patient_id, room_number, admission_date, discharge_date, status, notes } = req.body;
    await db.query(
      'UPDATE admissions SET patient_id=?, room_number=?, admission_date=?, discharge_date=?, status=?, notes=? WHERE admission_id=?',
      [patient_id, room_number, admission_date, discharge_date, status, notes, req.params.id]
    );
    res.json({ message: 'Admission updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const remove = async (req, res) => {
  try {
    await db.query('DELETE FROM admissions WHERE admission_id = ?', [req.params.id]);
    res.json({ message: 'Admission deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { getAll, create, update, remove };
