// ============================================================
// ROUTES/SEATMATRIX.JS
// ============================================================
const express = require('express');
const router = express.Router();
const { all, get, run, generateId } = require('../db');

router.get('/', (req, res) => {
    const matrices = all('SELECT sm.*, p.name as program_name, p.code as program_code, ay.label as academic_year_label FROM seat_matrix sm LEFT JOIN programs p ON p.id=sm.program_id LEFT JOIN academic_years ay ON ay.id=sm.academic_year_id ORDER BY sm.created_at DESC');
    const result = matrices.map(m => ({ ...m, quotas: all('SELECT * FROM seat_quotas WHERE seat_matrix_id = ?', [m.id]) }));
    res.json(result);
});

router.get('/:id', (req, res) => {
    const m = get('SELECT * FROM seat_matrix WHERE id = ?', [req.params.id]);
    if (!m) return res.status(404).json({ error: 'Not found' });
    res.json({ ...m, quotas: all('SELECT * FROM seat_quotas WHERE seat_matrix_id = ?', [m.id]) });
});

router.get('/:id/stats', (req, res) => {
    const m = get('SELECT * FROM seat_matrix WHERE id = ?', [req.params.id]);
    if (!m) return res.status(404).json({ error: 'Not found' });
    const quotas = all('SELECT * FROM seat_quotas WHERE seat_matrix_id = ?', [m.id]);
    const allocated = all("SELECT quota_type, COUNT(*) as count FROM applicants WHERE program_id=? AND academic_year_id=? AND allocation_status='allocated' GROUP BY quota_type", [m.program_id, m.academic_year_id]);
    const allocMap = {};
    allocated.forEach(a => { allocMap[a.quota_type] = Number(a.count); });
    const quotaStats = quotas.map(q => ({ name: q.name, total: q.seats, filled: allocMap[q.name] || 0, remaining: q.seats - (allocMap[q.name] || 0) }));
    const totalAllocated = allocated.reduce((s, a) => s + Number(a.count), 0);
    res.json({ intake: m.intake, supernumerary: m.supernumerary, totalAllocated, totalRemaining: m.intake - totalAllocated, quotas: quotaStats });
});

router.post('/', (req, res) => {
    const { program_id, academic_year_id, intake, supernumerary = 0, quotas = [] } = req.body;
    const id = generateId('sm');
    run('INSERT INTO seat_matrix (id,program_id,academic_year_id,intake,supernumerary) VALUES (?,?,?,?,?)', [id, program_id, academic_year_id, intake, supernumerary]);
    quotas.forEach(q => run('INSERT INTO seat_quotas (id,seat_matrix_id,name,seats) VALUES (?,?,?,?)', [generateId('sq'), id, q.name, q.seats]));
    res.status(201).json({ ...get('SELECT * FROM seat_matrix WHERE id = ?', [id]), quotas: all('SELECT * FROM seat_quotas WHERE seat_matrix_id = ?', [id]) });
});

router.put('/:id', (req, res) => {
    const { program_id, academic_year_id, intake, supernumerary = 0, quotas = [] } = req.body;
    run("UPDATE seat_matrix SET program_id=?,academic_year_id=?,intake=?,supernumerary=?,updated_at=datetime('now') WHERE id=?", [program_id, academic_year_id, intake, supernumerary, req.params.id]);
    run('DELETE FROM seat_quotas WHERE seat_matrix_id = ?', [req.params.id]);
    quotas.forEach(q => run('INSERT INTO seat_quotas (id,seat_matrix_id,name,seats) VALUES (?,?,?,?)', [generateId('sq'), req.params.id, q.name, q.seats]));
    res.json({ ...get('SELECT * FROM seat_matrix WHERE id = ?', [req.params.id]), quotas: all('SELECT * FROM seat_quotas WHERE seat_matrix_id = ?', [req.params.id]) });
});

router.delete('/:id', (req, res) => {
    run('DELETE FROM seat_quotas WHERE seat_matrix_id = ?', [req.params.id]);
    run('DELETE FROM seat_matrix WHERE id = ?', [req.params.id]);
    res.json({ success: true });
});

module.exports = router;
