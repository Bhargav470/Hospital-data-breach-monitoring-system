const router = require('express').Router();
const db = require('../config/db');
const { protect } = require('../middleware/authMiddleware');
router.get('/', protect, async (req, res) => {
  const { search, page = 1, limit = 15 } = req.query;
  let q = 'SELECT * FROM Patient WHERE 1=1';
  const p = [];
  if (search) { q += ' AND (name LIKE ? OR health_record_no LIKE ?)'; p.push(`%${search}%`, `%${search}%`); }
  q += ` LIMIT ${+limit} OFFSET ${(+page-1)*+limit}`;
  const [rows] = await db.execute(q, p);
  const [[{total}]] = await db.execute('SELECT COUNT(*) as total FROM Patient');
  res.json({ data: rows, total });
});
module.exports = router;