const db = require('../config/db');

const getAll = async (req, res) => {
  try {
    const { search = '', page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const like = `%${search}%`;
    const [rows] = await db.query(
      `SELECT lt.*, p.full_name as patient_name FROM lab_tests lt
       JOIN patients p ON lt.patient_id=p.patient_id
       WHERE p.full_name LIKE ? OR lt.test_name LIKE ?
       ORDER BY lt.test_date DESC LIMIT ? OFFSET ?`,
      [like, like, parseInt(limit), parseInt(offset)]
    );
    const [[{ total }]] = await db.query(
      'SELECT COUNT(*) as total FROM lab_tests lt JOIN patients p ON lt.patient_id=p.patient_id WHERE p.full_name LIKE ? OR lt.test_name LIKE ?',
      [like, like]
    );
    res.json({ data: rows, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const getPatientHistory = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM lab_tests WHERE patient_id=? ORDER BY test_date DESC', [req.params.patientId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const create = async (req, res) => {
  try {
    const { patient_id, test_name, result, test_date, status } = req.body;
    if (!patient_id || !test_name) return res.status(400).json({ message: 'Required fields missing.' });
    const [r] = await db.query(
      'INSERT INTO lab_tests (patient_id, test_name, result, test_date, status) VALUES (?, ?, ?, ?, ?)',
      [patient_id, test_name, result, test_date || new Date().toISOString().split('T')[0], status || 'Pending']
    );
    res.status(201).json({ message: 'Lab test created.', test_id: r.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const update = async (req, res) => {
  try {
    const { patient_id, test_name, result, test_date, status } = req.body;
    await db.query(
      'UPDATE lab_tests SET patient_id=?, test_name=?, result=?, test_date=?, status=? WHERE test_id=?',
      [patient_id, test_name, result, test_date, status, req.params.id]
    );
    res.json({ message: 'Lab test updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const remove = async (req, res) => {
  try {
    await db.query('DELETE FROM lab_tests WHERE test_id = ?', [req.params.id]);
    res.json({ message: 'Lab test deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { getAll, getPatientHistory, create, update, remove };
