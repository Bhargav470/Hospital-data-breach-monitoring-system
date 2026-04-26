const db = require('../config/db');

exports.getAll = async (req, res) => {
  const { status, hospital_id, type, search, page = 1, limit = 10 } = req.query;
  let query = `SELECT bi.*, h.address as hospital_name, h.type as hospital_type,
               bt.type_name, bt.category
               FROM Breach_Incident bi 
               JOIN Hospital h ON bi.hospital_id = h.hospital_id
               JOIN Breach_Type bt ON bi.breach_type_id = bt.breach_type_id
               WHERE 1=1`;
  const params = [];
  if (status) { query += ' AND bi.status = ?'; params.push(status); }
  if (hospital_id) { query += ' AND bi.hospital_id = ?'; params.push(hospital_id); }
  if (type) { query += ' AND bt.category = ?'; params.push(type); }
  if (search) { query += ' AND (h.address LIKE ? OR bt.type_name LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
  const offset = (page - 1) * limit;
  query += ` ORDER BY bi.occurrence_date DESC LIMIT ${+limit} OFFSET ${offset}`;
  try {
    const [rows] = await db.execute(query, params);
    const [[{ total }]] = await db.execute('SELECT COUNT(*) as total FROM Breach_Incident');
    res.json({ data: rows, total, page: +page, limit: +limit });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT bi.*, h.address as hospital_name, h.contact_email,
              bt.type_name, bt.category, bt.description as type_description
       FROM Breach_Incident bi 
       JOIN Hospital h ON bi.hospital_id = h.hospital_id
       JOIN Breach_Type bt ON bi.breach_type_id = bt.breach_type_id
       WHERE bi.breach_id = ?`, [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ message: 'Not found' });
    const [investigations] = await db.execute(
      `SELECT i.*, sp.name as investigator_name FROM Investigation i 
       JOIN Security_Personnel sp ON i.responsible_person_id = sp.person_id
       WHERE i.breach_id = ?`, [req.params.id]
    );
    const [remediations] = await db.execute(
      `SELECT r.*, sp.name as assignee_name FROM Remediation_Action r
       JOIN Security_Personnel sp ON r.responsible_person_id = sp.person_id
       WHERE r.breach_id = ?`, [req.params.id]
    );
    const [notifications] = await db.execute(
      'SELECT * FROM Notification WHERE breach_id = ?', [req.params.id]
    );
    const [compliance] = await db.execute(
      `SELECT cr.*, sp.name as submitted_by_name FROM Compliance_Report cr
       LEFT JOIN Security_Personnel sp ON cr.submitted_by = sp.person_id
       WHERE cr.breach_id = ?`, [req.params.id]
    );
    res.json({ ...rows[0], investigations, remediations, notifications, compliance });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.create = async (req, res) => {
  const { hospital_id, breach_type_id, location_of_breach, occurrence_date, individuals_affected, status } = req.body;
  try {
    const [result] = await db.execute(
      'INSERT INTO Breach_Incident (hospital_id,breach_type_id,location_of_breach,occurrence_date,individuals_affected,status) VALUES (?,?,?,?,?,?)',
      [hospital_id, breach_type_id, location_of_breach, occurrence_date, individuals_affected, status || 'Open']
    );
    res.status(201).json({ breach_id: result.insertId, message: 'Breach created' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.update = async (req, res) => {
  const { status, individuals_affected, location_of_breach } = req.body;
  try {
    await db.execute(
      'UPDATE Breach_Incident SET status=?, individuals_affected=?, location_of_breach=? WHERE breach_id=?',
      [status, individuals_affected, location_of_breach, req.params.id]
    );
    res.json({ message: 'Updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    await db.execute('DELETE FROM Breach_Incident WHERE breach_id = ?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};