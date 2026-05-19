const db = require('../config/db');

const getAll = async (req, res) => {
  try {
    const { search = '', status = '', page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const like = `%${search}%`;
    let query = `SELECT b.*, p.full_name as patient_name,
                 COALESCE(SUM(pay.amount_paid),0) as amount_paid
                 FROM bills b JOIN patients p ON b.patient_id=p.patient_id
                 LEFT JOIN payments pay ON b.bill_id=pay.bill_id
                 WHERE p.full_name LIKE ?`;
    const params = [like];
    if (status) { query += ' AND b.status=?'; params.push(status); }
    query += ' GROUP BY b.bill_id ORDER BY b.bill_date DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));
    const [rows] = await db.query(query, params);
    const [[{ total }]] = await db.query(
      `SELECT COUNT(*) as total FROM bills b JOIN patients p ON b.patient_id=p.patient_id WHERE p.full_name LIKE ?${status ? ' AND b.status=?' : ''}`,
      status ? [like, status] : [like]
    );
    res.json({ data: rows, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const getOne = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT b.*, p.full_name as patient_name, p.phone, p.address,
       COALESCE(SUM(pay.amount_paid),0) as amount_paid
       FROM bills b JOIN patients p ON b.patient_id=p.patient_id
       LEFT JOIN payments pay ON b.bill_id=pay.bill_id
       WHERE b.bill_id=? GROUP BY b.bill_id`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ message: 'Bill not found.' });
    const [payments] = await db.query('SELECT * FROM payments WHERE bill_id=?', [req.params.id]);
    res.json({ ...rows[0], payments });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const create = async (req, res) => {
  try {
    const { patient_id, total_amount, bill_date, description } = req.body;
    if (!patient_id || !total_amount) return res.status(400).json({ message: 'Required fields missing.' });
    const [result] = await db.query(
      'INSERT INTO bills (patient_id, total_amount, bill_date, description) VALUES (?, ?, ?, ?)',
      [patient_id, total_amount, bill_date || new Date().toISOString().split('T')[0], description]
    );
    res.status(201).json({ message: 'Bill created.', bill_id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const update = async (req, res) => {
  try {
    const { patient_id, total_amount, bill_date, status, description } = req.body;
    await db.query(
      'UPDATE bills SET patient_id=?, total_amount=?, bill_date=?, status=?, description=? WHERE bill_id=?',
      [patient_id, total_amount, bill_date, status, description, req.params.id]
    );
    res.json({ message: 'Bill updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const remove = async (req, res) => {
  try {
    await db.query('DELETE FROM bills WHERE bill_id = ?', [req.params.id]);
    res.json({ message: 'Bill deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { getAll, getOne, create, update, remove };
