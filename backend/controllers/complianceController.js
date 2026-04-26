const db = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT cr.*, sp.name as submitter, bi.occurrence_date, h.address as hospital
       FROM Compliance_Report cr
       JOIN Breach_Incident bi ON cr.breach_id = bi.breach_id
       JOIN Hospital h ON bi.hospital_id = h.hospital_id
       LEFT JOIN Security_Personnel sp ON cr.submitted_by = sp.person_id
       ORDER BY cr.date_filed DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.create = async (req, res) => {
  const { breach_id, regulatory_body, submitted_by, date_filed } = req.body;
  try {
    const [result] = await db.execute(
      'INSERT INTO Compliance_Report (breach_id,report_status,date_filed,regulatory_body,submitted_by) VALUES (?,?,?,?,?)',
      [breach_id, 'Draft', date_filed, regulatory_body, submitted_by]
    );
    res.status(201).json({ report_id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    await db.execute(
      'UPDATE Compliance_Report SET report_status=? WHERE report_id=?',
      [req.body.status, req.params.id]
    );
    res.json({ message: 'Status updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};