
const db = require('../database.js');

const addPatient = async (req, res) => {
  try {
    const { name, age, gender } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Patient name is required' });
    }

    const result = await db.query(
      'INSERT INTO patients (name, age, gender) VALUES ($1, $2, $3) RETURNING *',
      [name, age, gender]
    );
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error adding patient:', err);
    res.status(500).json({ error: err.message });
  }
};

const getPatients = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM patients ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching patients:', err);
    res.status(500).json({ error: err.message });
  }
};

const deletePatient = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM patients WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Patient not found' });
    }
    
    res.json({ message: 'Patient deleted successfully' });
  } catch (err) {
    console.error('Error deleting patient:', err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  addPatient,
  getPatients,
  deletePatient,
};
