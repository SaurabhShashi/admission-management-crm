// ============================================================
// ROUTES/CONFIRMATION.JS
// ============================================================
const express = require('express');
const router = express.Router();
const { get, run, generateAdmissionNumber } = require('../db');

router.put('/:id/confirm', (req, res) => {
  const app = get('SELECT * FROM applicants WHERE id=?', [req.params.id]);
  if (!app) return res.status(404).json({ error: 'Applicant not found' });
  if (app.allocation_status !== 'allocated') return res.status(400).json({ error: 'Seat not allocated yet' });
  if (app.admission_number) return res.status(400).json({ error: 'Already confirmed' });

  const { fee_amount, fee_receipt } = req.body;
  if (!fee_amount) return res.status(400).json({ error: 'Fee amount is required' });

  const program = get('SELECT p.*, d.campus_id FROM programs p LEFT JOIN departments d ON d.id=p.department_id WHERE p.id=?', [app.program_id]);
  const academicYear = get('SELECT * FROM academic_years WHERE id=?', [app.academic_year_id]);
  const campus = program ? get('SELECT * FROM campuses WHERE id=?', [program.campus_id]) : null;
  const institution = campus ? get('SELECT * FROM institutions WHERE id=?', [campus.institution_id]) : null;

  const admissionNumber = generateAdmissionNumber(app, program, academicYear, institution);

  run("UPDATE applicants SET fee_status='paid',fee_amount=?,fee_receipt=?,fee_paid_at=datetime('now'),admission_number=?,confirmed_at=datetime('now'),updated_at=datetime('now') WHERE id=?",
    [fee_amount, fee_receipt || null, admissionNumber, req.params.id]);

  res.json(get('SELECT * FROM applicants WHERE id=?', [req.params.id]));
});

router.put('/:id/fee', (req, res) => {
  const { fee_status, fee_amount, fee_receipt } = req.body;
  run("UPDATE applicants SET fee_status=?,fee_amount=?,fee_receipt=?,updated_at=datetime('now') WHERE id=?",
    [fee_status, fee_amount, fee_receipt, req.params.id]);
  res.json(get('SELECT * FROM applicants WHERE id=?', [req.params.id]));
});

module.exports = router;
