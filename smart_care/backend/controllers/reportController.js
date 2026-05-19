const db = require('../config/db');

const getDashboard = async (req, res) => {
  try {
    const [[{ total_patients }]] = await db.query('SELECT COUNT(*) as total_patients FROM patients');
    const [[{ total_doctors }]] = await db.query('SELECT COUNT(*) as total_doctors FROM doctors');
    const [[{ total_appointments }]] = await db.query('SELECT COUNT(*) as total_appointments FROM appointments WHERE DATE(appointment_date) = CURDATE()');
    const [[{ total_revenue }]] = await db.query('SELECT COALESCE(SUM(amount_paid),0) as total_revenue FROM payments WHERE MONTH(payment_date)=MONTH(CURDATE()) AND YEAR(payment_date)=YEAR(CURDATE())');
    const [[{ active_admissions }]] = await db.query('SELECT COUNT(*) as active_admissions FROM admissions WHERE status="Active"');
    const [[{ unpaid_bills }]] = await db.query('SELECT COUNT(*) as unpaid_bills FROM bills WHERE status="Unpaid"');
    const [low_stock] = await db.query('SELECT medicine_name, quantity FROM medicines WHERE quantity <= low_stock_alert ORDER BY quantity ASC LIMIT 5');
    const [upcoming] = await db.query(
      `SELECT a.appointment_date, p.full_name as patient_name, d.full_name as doctor_name, a.status
       FROM appointments a JOIN patients p ON a.patient_id=p.patient_id JOIN doctors d ON a.doctor_id=d.doctor_id
       WHERE a.appointment_date >= NOW() AND a.status='Scheduled' ORDER BY a.appointment_date ASC LIMIT 5`
    );
    res.json({ total_patients, total_doctors, total_appointments, total_revenue, active_admissions, unpaid_bills, low_stock, upcoming });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const getMonthlyRevenue = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT MONTH(payment_date) as month, YEAR(payment_date) as year, SUM(amount_paid) as revenue
       FROM payments WHERE YEAR(payment_date) = YEAR(CURDATE())
       GROUP BY YEAR(payment_date), MONTH(payment_date) ORDER BY month`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const getAppointmentStats = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT status, COUNT(*) as count FROM appointments
       WHERE MONTH(appointment_date)=MONTH(CURDATE()) GROUP BY status`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const getPatientStats = async (req, res) => {
  try {
    const [monthly] = await db.query(
      `SELECT MONTH(created_at) as month, COUNT(*) as count FROM patients
       WHERE YEAR(created_at)=YEAR(CURDATE()) GROUP BY MONTH(created_at) ORDER BY month`
    );
    res.json(monthly);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { getDashboard, getMonthlyRevenue, getAppointmentStats, getPatientStats };
