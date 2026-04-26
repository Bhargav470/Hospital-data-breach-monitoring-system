const db = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT i.*, bi.location_of_breach, sp.name as investigator, h.address as hospital
       FROM Investigation i
       JOIN Breach_Incident bi ON i.breach_id = bi.breach_id
       JOIN Security_Personnel sp ON i.responsible_person_id = sp.person_id
       JOIN Hospital h ON bi.hospital_id = h.hospital_id
       ORDER BY i.start_date DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.create = async (req, res) => {
  const { breach_id, responsible_person_id, start_date, description } = req.body;
  try {
    const [result] = await db.execute(
      'INSERT INTO Investigation (breach_id,responsible_person_id,start_date,description) VALUES (?,?,?,?)',
      [breach_id, responsible_person_id, start_date, description]
    );
    // Auto update breach status
    await db.execute("UPDATE Breach_Incident SET status='Investigating' WHERE breach_id=?", [breach_id]);
    res.status(201).json({ investigation_id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.closeInvestigation = async (req, res) => {
  const { findings, end_date } = req.body;
  try {
    await db.execute(
      'UPDATE Investigation SET findings=?, end_date=? WHERE investigation_id=?',
      [findings, end_date, req.params.id]
    );
    res.json({ message: 'Investigation closed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};