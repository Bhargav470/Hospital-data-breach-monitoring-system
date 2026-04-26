const router = require('express').Router();
const db = require('../config/db');
const { protect } = require('../middleware/authMiddleware');
router.get('/', protect, async (req, res) => {
  const [rows] = await db.execute(
    `SELECT n.*, bi.location_of_breach, h.address as hospital
     FROM Notification n
     JOIN Breach_Incident bi ON n.breach_id = bi.breach_id
     JOIN Hospital h ON bi.hospital_id = h.hospital_id
     ORDER BY n.sent_datetime DESC LIMIT 100`
  );
  res.json(rows);
});
router.post('/', protect, async (req, res) => {
  const { breach_id, channel, recipient } = req.body;
  await db.execute(
    'INSERT INTO Notification (breach_id, channel, recipient, sent_datetime, status) VALUES (?,?,?,NOW(),?)',
    [breach_id, channel, recipient, 'Sent']
  );
  res.json({ message: 'Notification sent' });
});
module.exports = router;