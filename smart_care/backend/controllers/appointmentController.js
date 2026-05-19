const db = require('../config/db');

const getAll = async (req, res) => {
  try {
    const { search = '', status = '', page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const like = `%${search}%`;
    let query = `SELECT a.*, p.full_name as patient_name, d.full_name as doctor_name
                 FROM appointments a
                 JOIN patients p ON a.patient_id = p.patient_id
                 JOIN doctors d ON a.doctor_id = d.doctor_id
                 WHERE (p.full_name LIKE ? OR d.full_name LIKE ?)`;
    const params = [like, like];
    if (status) { query += ' AND a.status = ?'; params.push(status); }
    query += ' ORDER BY a.appointment_date DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));
    const [rows] = await db.query(query, params);
    const [[{ total }]] = await db.query(
      `SELECT COUNT(*) as total FROM appointments a JOIN patients p ON a.patient_id=p.patient_id JOIN doctors d ON a.doctor_id=d.doctor_id WHERE (p.full_name LIKE ? OR d.full_name LIKE ?)${status ? ' AND a.status=?' : ''}`,
      status ? [like, like, status] : [like, like]
    );
    res.json({ data: rows, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const create = async (req, res) => {
  try {
    const { patient_id, doctor_id, appointment_date, notes } = req.body;
    if (!patient_id || !doctor_id || !appointment_date) return res.status(400).json({ message: 'Required fields missing.' });
    const [conflict] = await db.query(
      'SELECT appointment_id FROM appointments WHERE doctor_id=? AND appointment_date=? AND status="Scheduled"',
      [doctor_id, appointment_date]
    );
    if (conflict.length) return res.status(409).json({ message: 'Doctor already has an appointment at this time.' });
    const [result] = await db.query(
      'INSERT INTO appointments (patient_id, doctor_id, appointment_date, notes) VALUES (?, ?, ?, ?)',
      [patient_id, doctor_id, appointment_date, notes]
    );
    res.status(201).json({ message: 'Appointment created.', appointment_id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const update = async (req, res) => {
  try {
    const { patient_id, doctor_id, appointment_date, status, notes } = req.body;
    await db.query(
      'UPDATE appointments SET patient_id=?, doctor_id=?, appointment_date=?, status=?, notes=? WHERE appointment_id=?',
      [patient_id, doctor_id, appointment_date, status, notes, req.params.id]
    );
    res.json({ message: 'Appointment updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const remove = async (req, res) => {
  try {
    await db.query('DELETE FROM appointments WHERE appointment_id = ?', [req.params.id]);
    res.json({ message: 'Appointment deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { getAll, create, update, remove };
