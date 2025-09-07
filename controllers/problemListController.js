
const db = require('../database.js');

const getProblems = (req, res) => {
  const { patientId } = req.params;
  db.all('SELECT * FROM problem_lists WHERE patient_id = ?', [patientId], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
};

const addProblem = (req, res) => {
  const { patientId } = req.params;
  const { problem } = req.body;
  if (!problem) {
    return res.status(400).json({ error: 'Problem is required' });
  }

  db.run('INSERT INTO problem_lists (patient_id, problem) VALUES (?, ?)', [patientId, problem], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ id: this.lastID, patient_id: patientId, problem });
  });
};

const deleteProblem = (req, res) => {
  const { problemId } = req.params;
  db.run('DELETE FROM problem_lists WHERE id = ?', problemId, function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Problem not found' });
    }
    res.json({ message: 'Problem deleted successfully' });
  });
};

module.exports = {
    getProblems,
    addProblem,
    deleteProblem,
};
