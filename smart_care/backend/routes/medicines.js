const router = require('express').Router();
const c = require('../controllers/medicineController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.get('/', c.getAll);
router.get('/alerts/low-stock', c.getLowStock);
router.post('/', c.create);
router.put('/:id', c.update);
router.delete('/:id', c.remove);

module.exports = router;
