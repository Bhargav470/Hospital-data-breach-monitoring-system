const db = require('../config/db');

exports.getStats = async (req, res) => {
  try {
    const [[{ total_breaches }]] = await db.execute('SELECT COUNT(*) as total_breaches FROM Breach_Incident');
    const [[{ open_breaches }]] = await db.execute("SELECT COUNT(*) as open_breaches FROM Breach_Incident WHERE status='Open'");
    const [[{ investigating }]] = await db.execute("SELECT COUNT(*) as investigating FROM Breach_Incident WHERE status='Investigating'");
    const [[{ closed }]] = await db.execute("SELECT COUNT(*) as closed FROM Breach_Incident WHERE status='Closed'");
    const [[{ total_affected }]] = await db.execute('SELECT SUM(individuals_affected) as total_affected FROM Breach_Incident');
    const [[{ total_hospitals }]] = await db.execute('SELECT COUNT(*) as total_hospitals FROM Hospital');
    const [breach_by_type] = await db.execute(
      `SELECT bt.type_name, bt.category, COUNT(*) as count 
       FROM Breach_Incident bi JOIN Breach_Type bt ON bi.breach_type_id = bt.breach_type_id 
       GROUP BY bt.type_name, bt.category`
    );
    const [monthly_breaches] = await db.execute(
      `SELECT DATE_FORMAT(occurrence_date,'%Y-%m') as month, COUNT(*) as count 
       FROM Breach_Incident GROUP BY month ORDER BY month DESC LIMIT 12`
    );
    const [top_hospitals] = await db.execute(
      `SELECT h.address, h.type, COUNT(*) as breach_count, SUM(bi.individuals_affected) as total_affected
       FROM Breach_Incident bi JOIN Hospital h ON bi.hospital_id = h.hospital_id
       GROUP BY h.hospital_id ORDER BY breach_count DESC LIMIT 5`
    );
    const [recent_breaches] = await db.execute(
      `SELECT bi.*, h.address as hospital_name, bt.type_name 
       FROM Breach_Incident bi 
       JOIN Hospital h ON bi.hospital_id = h.hospital_id
       JOIN Breach_Type bt ON bi.breach_type_id = bt.breach_type_id
       ORDER BY occurrence_date DESC LIMIT 5`
    );
    res.json({
      total_breaches, open_breaches, investigating, closed,
      total_affected, total_hospitals,
      breach_by_type, monthly_breaches, top_hospitals, recent_breaches
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};