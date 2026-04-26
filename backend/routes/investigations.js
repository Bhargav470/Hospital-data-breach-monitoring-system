const router = require('express').Router();
const ctrl = require('../controllers/investigationController');
const { protect, authorize } = require('../middleware/authMiddleware');
const audit = require('../middleware/auditLogger');

router.get('/', protect, ctrl.getAll);
router.post('/', protect, authorize('Admin', 'Manager', 'Analyst'), audit('CREATE_INVESTIGATION'), ctrl.create);
router.put('/:id/close', protect, authorize('Admin', 'Manager', 'Analyst'), audit('CLOSE_INVESTIGATION'), ctrl.closeInvestigation);

module.exports = router;
