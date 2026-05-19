const db = require('../config/db');

const getAll = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const [rows] = await db.query(
      `SELECT pay.*, b.total_amount, b.status as bill_status, p.full_name as patient_name
       FROM payments pay JOIN bills b ON pay.bill_id=b.bill_id
       JOIN patients p ON b.patient_id=p.patient_id
       ORDER BY pay.payment_date DESC LIMIT ? OFFSET ?`,
      [parseInt(limit), parseInt(offset)]
    );
    const [[{ total }]] = await db.query('SELECT COUNT(*) as total FROM payments');
    res.json({ data: rows, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const create = async (req, res) => {
  try {
    const { bill_id, amount_paid, payment_method, payment_date } = req.body;
    if (!bill_id || !amount_paid) return res.status(400).json({ message: 'Required fields missing.' });
    const [result] = await db.query(
      'INSERT INTO payments (bill_id, amount_paid, payment_method, payment_date) VALUES (?, ?, ?, ?)',
      [bill_id, amount_paid, payment_method || 'Cash', payment_date || new Date().toISOString().split('T')[0]]
    );
    // Update bill status
    const [[bill]] = await db.query('SELECT total_amount FROM bills WHERE bill_id=?', [bill_id]);
    const [[{ paid }]] = await db.query('SELECT COALESCE(SUM(amount_paid),0) as paid FROM payments WHERE bill_id=?', [bill_id]);
    const status = paid >= bill.total_amount ? 'Paid' : paid > 0 ? 'Partial' : 'Unpaid';
    await db.query('UPDATE bills SET status=? WHERE bill_id=?', [status, bill_id]);
    res.status(201).json({ message: 'Payment recorded.', payment_id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const remove = async (req, res) => {
  try {
    await db.query('DELETE FROM payments WHERE payment_id = ?', [req.params.id]);
    res.json({ message: 'Payment deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { getAll, create, remove };
