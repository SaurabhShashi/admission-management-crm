// ============================================================
// ROUTES/MASTERS.JS
// ============================================================
const express = require('express');
const router = express.Router();
const { all, get, run, generateId } = require('../db');

// ─── Institutions ──────────────────────────────────────────
router.get('/institutions', (req, res) => res.json(all('SELECT * FROM institutions ORDER BY created_at DESC')));
router.get('/institutions/:id', (req, res) => {
    const row = get('SELECT * FROM institutions WHERE id = ?', [req.params.id]);
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row);
});
router.post('/institutions', (req, res) => {
    const id = generateId('inst');
    const { name, code, address, phone, email, status = 'active' } = req.body;
    run('INSERT INTO institutions (id,name,code,address,phone,email,status) VALUES (?,?,?,?,?,?,?)', [id, name, code, address, phone, email, status]);
    res.status(201).json(get('SELECT * FROM institutions WHERE id = ?', [id]));
});
router.put('/institutions/:id', (req, res) => {
    const { name, code, address, phone, email, status } = req.body;
    run("UPDATE institutions SET name=?,code=?,address=?,phone=?,email=?,status=?,updated_at=datetime('now') WHERE id=?", [name, code, address, phone, email, status, req.params.id]);
    res.json(get('SELECT * FROM institutions WHERE id = ?', [req.params.id]));
});
router.delete('/institutions/:id', (req, res) => {
    run('DELETE FROM institutions WHERE id = ?', [req.params.id]);
    res.json({ success: true });
});

// ─── Campuses ─────────────────────────────────────────────
router.get('/campuses', (req, res) => {
    res.json(all('SELECT c.*, i.name as institution_name FROM campuses c LEFT JOIN institutions i ON i.id=c.institution_id ORDER BY c.created_at DESC'));
});
router.get('/campuses/:id', (req, res) => {
    const row = get('SELECT * FROM campuses WHERE id = ?', [req.params.id]);
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row);
});
router.post('/campuses', (req, res) => {
    const id = generateId('campus');
    const { institution_id, name, code, address, status = 'active' } = req.body;
    run('INSERT INTO campuses (id,institution_id,name,code,address,status) VALUES (?,?,?,?,?,?)', [id, institution_id, name, code, address, status]);
    res.status(201).json(get('SELECT * FROM campuses WHERE id = ?', [id]));
});
router.put('/campuses/:id', (req, res) => {
    const { institution_id, name, code, address, status } = req.body;
    run("UPDATE campuses SET institution_id=?,name=?,code=?,address=?,status=?,updated_at=datetime('now') WHERE id=?", [institution_id, name, code, address, status, req.params.id]);
    res.json(get('SELECT * FROM campuses WHERE id = ?', [req.params.id]));
});
router.delete('/campuses/:id', (req, res) => {
    run('DELETE FROM campuses WHERE id = ?', [req.params.id]);
    res.json({ success: true });
});

// ─── Departments ──────────────────────────────────────────
router.get('/departments', (req, res) => {
    res.json(all('SELECT d.*, c.name as campus_name, i.name as institution_name FROM departments d LEFT JOIN campuses c ON c.id=d.campus_id LEFT JOIN institutions i ON i.id=c.institution_id ORDER BY d.created_at DESC'));
});
router.get('/departments/:id', (req, res) => {
    const row = get('SELECT * FROM departments WHERE id = ?', [req.params.id]);
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row);
});
router.post('/departments', (req, res) => {
    const id = generateId('dept');
    const { campus_id, name, code, hod_name, status = 'active' } = req.body;
    run('INSERT INTO departments (id,campus_id,name,code,hod_name,status) VALUES (?,?,?,?,?,?)', [id, campus_id, name, code, hod_name, status]);
    res.status(201).json(get('SELECT * FROM departments WHERE id = ?', [id]));
});
router.put('/departments/:id', (req, res) => {
    const { campus_id, name, code, hod_name, status } = req.body;
    run("UPDATE departments SET campus_id=?,name=?,code=?,hod_name=?,status=?,updated_at=datetime('now') WHERE id=?", [campus_id, name, code, hod_name, status, req.params.id]);
    res.json(get('SELECT * FROM departments WHERE id = ?', [req.params.id]));
});
router.delete('/departments/:id', (req, res) => {
    run('DELETE FROM departments WHERE id = ?', [req.params.id]);
    res.json({ success: true });
});

// ─── Programs ─────────────────────────────────────────────
router.get('/programs', (req, res) => {
    res.json(all('SELECT p.*, d.name as department_name, d.code as department_code, c.name as campus_name, i.name as institution_name FROM programs p LEFT JOIN departments d ON d.id=p.department_id LEFT JOIN campuses c ON c.id=d.campus_id LEFT JOIN institutions i ON i.id=c.institution_id ORDER BY p.created_at DESC'));
});
router.get('/programs/:id', (req, res) => {
    const row = get('SELECT * FROM programs WHERE id = ?', [req.params.id]);
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row);
});
router.post('/programs', (req, res) => {
    const id = generateId('prog');
    const { department_id, name, code, course_type = 'UG', entry_type = 'Regular', duration = 4, status = 'active' } = req.body;
    run('INSERT INTO programs (id,department_id,name,code,course_type,entry_type,duration,status) VALUES (?,?,?,?,?,?,?,?)', [id, department_id, name, code, course_type, entry_type, duration, status]);
    res.status(201).json(get('SELECT * FROM programs WHERE id = ?', [id]));
});
router.put('/programs/:id', (req, res) => {
    const { department_id, name, code, course_type, entry_type, duration, status } = req.body;
    run("UPDATE programs SET department_id=?,name=?,code=?,course_type=?,entry_type=?,duration=?,status=?,updated_at=datetime('now') WHERE id=?", [department_id, name, code, course_type, entry_type, duration, status, req.params.id]);
    res.json(get('SELECT * FROM programs WHERE id = ?', [req.params.id]));
});
router.delete('/programs/:id', (req, res) => {
    run('DELETE FROM programs WHERE id = ?', [req.params.id]);
    res.json({ success: true });
});

// ─── Academic Years ───────────────────────────────────────
router.get('/academic-years', (req, res) => res.json(all('SELECT * FROM academic_years ORDER BY start_year DESC')));
router.get('/academic-years/:id', (req, res) => {
    const row = get('SELECT * FROM academic_years WHERE id = ?', [req.params.id]);
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row);
});
router.post('/academic-years', (req, res) => {
    const id = generateId('ay');
    const { label, start_year, end_year, status = 'active' } = req.body;
    run('INSERT INTO academic_years (id,label,start_year,end_year,status) VALUES (?,?,?,?,?)', [id, label, start_year, end_year, status]);
    res.status(201).json(get('SELECT * FROM academic_years WHERE id = ?', [id]));
});
router.put('/academic-years/:id', (req, res) => {
    const { label, start_year, end_year, status } = req.body;
    run('UPDATE academic_years SET label=?,start_year=?,end_year=?,status=? WHERE id=?', [label, start_year, end_year, status, req.params.id]);
    res.json(get('SELECT * FROM academic_years WHERE id = ?', [req.params.id]));
});
router.delete('/academic-years/:id', (req, res) => {
    run('DELETE FROM academic_years WHERE id = ?', [req.params.id]);
    res.json({ success: true });
});

module.exports = router;
