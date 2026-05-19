const router = require('express').Router();
const c = require('../controllers/reportController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.get('/dashboard', c.getDashboard);
router.get('/monthly-revenue', c.getMonthlyRevenue);
router.get('/appointment-stats', c.getAppointmentStats);
router.get('/patient-stats', c.getPatientStats);

module.exports = router;
