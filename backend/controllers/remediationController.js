const db = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT r.*, sp.name as assignee, bi.location_of_breach, h.address as hospital
       FROM Remediation_Action r
       JOIN Breach_Incident bi ON r.breach_id = bi.breach_id
       JOIN Security_Personnel sp ON r.responsible_person_id = sp.person_id
       JOIN Hospital h ON bi.hospital_id = h.hospital_id
       ORDER BY r.action_id DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.create = async (req, res) => {
  const { breach_id, responsible_person_id, action_taken, status } = req.body;
  try {
    const [result] = await db.execute(
      'INSERT INTO Remediation_Action (breach_id, responsible_person_id, action_taken, status) VALUES (?,?,?,?)',
      [breach_id, responsible_person_id, action_taken, status || 'Pending']
    );
    res.status(201).json({ action_id: result.insertId, message: 'Remediation created' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateStatus = async (req, res) => {
  const { status, action_taken } = req.body;
  try {
    await db.execute(
      'UPDATE Remediation_Action SET status=?, action_taken=? WHERE action_id=?',
      [status, action_taken, req.params.id]
    );
    res.json({ message: 'Remediation updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
