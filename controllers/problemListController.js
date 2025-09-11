
const db = require('../database.js');

const getProblems = async (req, res) => {
  try {
    const { patientId } = req.params;
    const result = await db.query(
      'SELECT * FROM problem_lists WHERE patient_id = $1 ORDER BY created_at DESC',
      [patientId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching problems:', err);
    res.status(500).json({ error: err.message });
  }
};

const addProblem = async (req, res) => {
  try {
    const { patientId } = req.params;
    const { problem } = req.body;
    if (!problem) {
      return res.status(400).json({ error: 'Problem is required' });
    }

    const result = await db.query(
      'INSERT INTO problem_lists (patient_id, problem) VALUES ($1, $2) RETURNING *',
      [patientId, problem]
    );
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error adding problem:', err);
    res.status(500).json({ error: err.message });
  }
};

const deleteProblem = async (req, res) => {
  try {
    const { problemId } = req.params;
    const result = await db.query(
      'DELETE FROM problem_lists WHERE id = $1 RETURNING *',
      [problemId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Problem not found' });
    }
    
    res.json({ message: 'Problem deleted successfully' });
  } catch (err) {
    console.error('Error deleting problem:', err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
    getProblems,
    addProblem,
    deleteProblem,
};
