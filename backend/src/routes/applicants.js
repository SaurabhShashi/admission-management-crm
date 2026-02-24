// ============================================================
// ROUTES/APPLICANTS.JS
// ============================================================
const express = require('express');
const router = express.Router();
const { all, get, run, generateId } = require('../db');

router.get('/', (req, res) => {
    res.json(all('SELECT a.*, p.name as program_name, p.code as program_code, ay.label as academic_year_label FROM applicants a LEFT JOIN programs p ON p.id=a.program_id LEFT JOIN academic_years ay ON ay.id=a.academic_year_id ORDER BY a.created_at DESC'));
});

router.get('/:id', (req, res) => {
    const a = get('SELECT a.*, p.name as program_name, p.code as program_code, ay.label as academic_year_label FROM applicants a LEFT JOIN programs p ON p.id=a.program_id LEFT JOIN academic_years ay ON ay.id=a.academic_year_id WHERE a.id=?', [req.params.id]);
    if (!a) return res.status(404).json({ error: 'Not found' });
    res.json({ ...a, documents: all('SELECT * FROM documents WHERE applicant_id=? ORDER BY created_at DESC', [req.params.id]) });
});

router.post('/', (req, res) => {
    const id = generateId('app');
    const { first_name, last_name, dob, gender, email, phone, address, category = 'GEN', program_id, academic_year_id, quota_type, rank_score, notes } = req.body;
    run('INSERT INTO applicants (id,first_name,last_name,dob,gender,email,phone,address,category,program_id,academic_year_id,quota_type,rank_score,notes) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
        [id, first_name, last_name, dob, gender, email, phone, address, category, program_id, academic_year_id, quota_type, rank_score, notes]);
    res.status(201).json(get('SELECT * FROM applicants WHERE id=?', [id]));
});

router.put('/:id', (req, res) => {
    const { first_name, last_name, dob, gender, email, phone, address, category, program_id, academic_year_id, quota_type, rank_score, notes } = req.body;
    run("UPDATE applicants SET first_name=?,last_name=?,dob=?,gender=?,email=?,phone=?,address=?,category=?,program_id=?,academic_year_id=?,quota_type=?,rank_score=?,notes=?,updated_at=datetime('now') WHERE id=?",
        [first_name, last_name, dob, gender, email, phone, address, category, program_id, academic_year_id, quota_type, rank_score, notes, req.params.id]);
    res.json(get('SELECT * FROM applicants WHERE id=?', [req.params.id]));
});

router.delete('/:id', (req, res) => {
    run('DELETE FROM documents WHERE applicant_id=?', [req.params.id]);
    run('DELETE FROM applicants WHERE id=?', [req.params.id]);
    res.json({ success: true });
});

// ─── Documents ────────────────────────────────────────────
router.get('/:id/documents', (req, res) => res.json(all('SELECT * FROM documents WHERE applicant_id=? ORDER BY created_at DESC', [req.params.id])));

router.post('/:id/documents', (req, res) => {
    const docId = generateId('doc');
    const { name, type = 'other', status = 'pending', remarks } = req.body;
    run('INSERT INTO documents (id,applicant_id,name,type,status,remarks) VALUES (?,?,?,?,?,?)', [docId, req.params.id, name, type, status, remarks]);
    res.status(201).json(get('SELECT * FROM documents WHERE id=?', [docId]));
});

router.put('/:id/documents/:docId', (req, res) => {
    const { name, type, status, remarks } = req.body;
    run("UPDATE documents SET name=?,type=?,status=?,remarks=?,updated_at=datetime('now') WHERE id=? AND applicant_id=?", [name, type, status, remarks, req.params.docId, req.params.id]);
    res.json(get('SELECT * FROM documents WHERE id=?', [req.params.docId]));
});

router.delete('/:id/documents/:docId', (req, res) => {
    run('DELETE FROM documents WHERE id=? AND applicant_id=?', [req.params.docId, req.params.id]);
    res.json({ success: true });
});

module.exports = router;
