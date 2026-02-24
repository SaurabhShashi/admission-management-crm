// ============================================================
// ROUTES/DASHBOARD.JS
// ============================================================
const express = require('express');
const router = express.Router();
const { all, get } = require('../db');

router.get('/stats', (req, res) => {
  try {
    const kpis = {
      totalApplicants: Number(get('SELECT COUNT(*) as c FROM applicants')?.c || 0),
      allocated: Number(get("SELECT COUNT(*) as c FROM applicants WHERE allocation_status='allocated'")?.c || 0),
      confirmed: Number(get('SELECT COUNT(*) as c FROM applicants WHERE admission_number IS NOT NULL')?.c || 0),
      feePending: Number(get("SELECT COUNT(*) as c FROM applicants WHERE allocation_status='allocated' AND admission_number IS NULL")?.c || 0),
      pendingDocs: Number(get("SELECT COUNT(DISTINCT applicant_id) as c FROM documents WHERE status != 'verified'")?.c || 0),
      totalIntake: Number(get('SELECT COALESCE(SUM(intake),0) as s FROM seat_matrix')?.s || 0),
      totalPrograms: Number(get('SELECT COUNT(*) as c FROM programs')?.c || 0),
    };

    const programStats = all(`
      SELECT sm.id, sm.program_id, sm.academic_year_id, sm.intake,
             p.name as program_name, p.code as program_code, ay.label as academic_year_label
      FROM seat_matrix sm
      LEFT JOIN programs p ON p.id = sm.program_id
      LEFT JOIN academic_years ay ON ay.id = sm.academic_year_id
    `).map(m => ({
      ...m,
      allocated_count: Number(
        get(
          "SELECT COUNT(*) as c FROM applicants WHERE program_id=? AND academic_year_id=? AND allocation_status='allocated'",
          [m.program_id, m.academic_year_id]
        )?.c || 0
      ),
    }));

    const quotaSummary = all('SELECT sq.name as quota_name, SUM(sq.seats) as total_seats FROM seat_quotas sq GROUP BY sq.name').map(q => {
      const filled = Number(get(
        "SELECT COUNT(*) as c FROM applicants WHERE quota_type=? AND allocation_status='allocated'",
        [q.quota_name]
      )?.c || 0);
      return {
        name: q.quota_name,
        total: Number(q.total_seats),
        filled,
        remaining: Number(q.total_seats) - filled,
      };
    });

    const feePendingList = all(`
      SELECT a.id, a.first_name, a.last_name, a.quota_type, p.code as program_code
      FROM applicants a
      LEFT JOIN programs p ON p.id = a.program_id
      WHERE a.allocation_status='allocated' AND a.admission_number IS NULL
      LIMIT 10
    `);

    const recentConfirmed = all(`
      SELECT a.first_name, a.last_name, a.admission_number, a.confirmed_at, p.code as program_code
      FROM applicants a
      LEFT JOIN programs p ON p.id = a.program_id
      WHERE a.admission_number IS NOT NULL
      ORDER BY a.confirmed_at DESC
      LIMIT 5
    `);

    res.json({ kpis, programStats, quotaSummary, feePendingList, recentConfirmed });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).json({ error: 'Internal Server Error', detail: err.message });
  }
});

module.exports = router;
