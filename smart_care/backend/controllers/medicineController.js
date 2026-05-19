const db = require('../config/db');

const getAll = async (req, res) => {
  try {
    const { search = '', page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const like = `%${search}%`;
    const [rows] = await db.query(
      'SELECT * FROM medicines WHERE medicine_name LIKE ? OR category LIKE ? ORDER BY medicine_name LIMIT ? OFFSET ?',
      [like, like, parseInt(limit), parseInt(offset)]
    );
    const [[{ total }]] = await db.query('SELECT COUNT(*) as total FROM medicines WHERE medicine_name LIKE ? OR category LIKE ?', [like, like]);
    res.json({ data: rows, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const getLowStock = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM medicines WHERE quantity <= low_stock_alert ORDER BY quantity ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const create = async (req, res) => {
  try {
    const { medicine_name, category, quantity, price, expiry_date, low_stock_alert } = req.body;
    if (!medicine_name) return res.status(400).json({ message: 'Name required.' });
    const [result] = await db.query(
      'INSERT INTO medicines (medicine_name, category, quantity, price, expiry_date, low_stock_alert) VALUES (?, ?, ?, ?, ?, ?)',
      [medicine_name, category, quantity || 0, price || 0, expiry_date, low_stock_alert || 10]
    );
    res.status(201).json({ message: 'Medicine added.', medicine_id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const update = async (req, res) => {
  try {
    const { medicine_name, category, quantity, price, expiry_date, low_stock_alert } = req.body;
    await db.query(
      'UPDATE medicines SET medicine_name=?, category=?, quantity=?, price=?, expiry_date=?, low_stock_alert=? WHERE medicine_id=?',
      [medicine_name, category, quantity, price, expiry_date, low_stock_alert, req.params.id]
    );
    res.json({ message: 'Medicine updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const remove = async (req, res) => {
  try {
    await db.query('DELETE FROM medicines WHERE medicine_id = ?', [req.params.id]);
    res.json({ message: 'Medicine deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { getAll, getLowStock, create, update, remove };
