// ============================================================
// ROUTES/ALLOCATION.JS
// ============================================================
const express = require('express');
const router = express.Router();
const { get, run } = require('../db');

router.put('/:id/allocate', (req, res) => {
    const app = get('SELECT * FROM applicants WHERE id=?', [req.params.id]);
    if (!app) return res.status(404).json({ error: 'Applicant not found' });
    if (app.allocation_status === 'allocated') return res.status(400).json({ error: 'Already allocated' });

    const matrix = get('SELECT sm.*, sq.seats FROM seat_matrix sm LEFT JOIN seat_quotas sq ON sq.seat_matrix_id=sm.id WHERE sm.program_id=? AND sm.academic_year_id=? AND sq.name=?',
        [app.program_id, app.academic_year_id, app.quota_type]);
    if (!matrix) return res.status(400).json({ error: `No seat matrix/quota found for '${app.quota_type}'` });

    const filled = get("SELECT COUNT(*) as c FROM applicants WHERE program_id=? AND academic_year_id=? AND quota_type=? AND allocation_status='allocated'",
        [app.program_id, app.academic_year_id, app.quota_type]);
    if (Number(filled.c) >= Number(matrix.seats)) return res.status(400).json({ error: `Quota '${app.quota_type}' is full (${filled.c}/${matrix.seats})` });

    const totalAllocated = get("SELECT COUNT(*) as c FROM applicants WHERE program_id=? AND academic_year_id=? AND allocation_status='allocated'", [app.program_id, app.academic_year_id]);
    if (Number(totalAllocated.c) >= Number(matrix.intake)) return res.status(400).json({ error: `Total intake of ${matrix.intake} is full` });

    run("UPDATE applicants SET allocation_status='allocated',allocated_at=datetime('now'),updated_at=datetime('now') WHERE id=?", [req.params.id]);
    res.json(get('SELECT * FROM applicants WHERE id=?', [req.params.id]));
});

router.put('/:id/revoke', (req, res) => {
    const app = get('SELECT * FROM applicants WHERE id=?', [req.params.id]);
    if (!app) return res.status(404).json({ error: 'Applicant not found' });
    if (app.admission_number) return res.status(400).json({ error: 'Cannot revoke — admission already confirmed' });

    run("UPDATE applicants SET allocation_status='pending',allocated_at=NULL,fee_status='pending',updated_at=datetime('now') WHERE id=?", [req.params.id]);
    res.json(get('SELECT * FROM applicants WHERE id=?', [req.params.id]));
});

module.exports = router;
