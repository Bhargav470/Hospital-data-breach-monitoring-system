const router = require('express').Router();
const db = require('../config/db');
const { protect, authorize } = require('../middleware/authMiddleware');
router.get('/', protect, authorize('Admin','Auditor'), async (req, res) => {
  const [rows] = await db.execute(
    `SELECT al.*, sp.name as user_name, sp.role as user_role
     FROM Audit_Log al LEFT JOIN Security_Personnel sp ON al.user_id = sp.person_id
     ORDER BY al.timestamp DESC LIMIT 100`
  );
  res.json(rows);
});
module.exports = router;