const router = require('express').Router();
const db = require('../config/db');
const { protect } = require('../middleware/authMiddleware');
router.get('/', protect, async (req, res) => {
  const [rows] = await db.execute('SELECT * FROM Hospital ORDER BY hospital_id');
  res.json(rows);
});
module.exports = router;