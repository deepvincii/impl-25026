
const db = require('../database.js');

const addPatient = (req, res) => {
  const { name, age, gender } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Patient name is required' });
  }

  db.run('INSERT INTO patients (name, age, gender) VALUES (?, ?, ?)', [name, age, gender], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ id: this.lastID, name, age, gender });
  });
};

const getPatients = (req, res) => {
  db.all('SELECT * FROM patients', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
};

const deletePatient = (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM patients WHERE id = ?', id, function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Patient not found' });
    }
    res.json({ message: 'Patient deleted successfully' });
  });
};

module.exports = {
  addPatient,
  getPatients,
  deletePatient,
};
