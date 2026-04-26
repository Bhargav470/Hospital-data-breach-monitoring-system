const db = require('../config/db');

const auditLog = (actionType) => async (req, res, next) => {
  const originalJson = res.json.bind(res);
  res.json = async (data) => {
    if (req.user) {
      try {
        await db.execute(
          'INSERT INTO Audit_Log (user_id, action_type, ip_address, details) VALUES (?,?,?,?)',
          [req.user.id, actionType, req.ip, JSON.stringify({ url: req.url, body: req.body })]
        );
      } catch (e) { console.error('Audit log error:', e); }
    }
    originalJson(data);
  };
  next();
};

module.exports = auditLog;