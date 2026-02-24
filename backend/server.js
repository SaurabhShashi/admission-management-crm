// ============================================================
// SERVER.JS — Express App Entry Point
// ============================================================
const express = require('express');
const cors = require('cors');

const { initDb } = require('./src/db');
const { seedIfEmpty } = require('./src/seed');

const mastersRouter = require('./src/routes/masters');
const seatMatrixRouter = require('./src/routes/seatMatrix');
const applicantsRouter = require('./src/routes/applicants');
const allocationRouter = require('./src/routes/allocation');
const confirmationRouter = require('./src/routes/confirmation');
const dashboardRouter = require('./src/routes/dashboard');
const { errorHandler } = require('./src/middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || 'http://localhost:4200';
app.use(cors({ origin: ALLOWED_ORIGIN }));
app.use(express.json());

// ─── Routes ───────────────────────────────────────────────
app.use('/api', mastersRouter);
app.use('/api/seat-matrix', seatMatrixRouter);
app.use('/api/applicants', applicantsRouter);
app.use('/api/allocation', allocationRouter);
app.use('/api/confirmation', confirmationRouter);
app.use('/api/dashboard', dashboardRouter);
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

app.use(errorHandler);

// ─── Boot (async because sql.js is WebAssembly) ──────────
async function start() {
    await initDb();
    seedIfEmpty();
    app.listen(PORT, () => console.log(`🎓 Admission API running on http://localhost:${PORT}`));
}

start().catch(err => {
    console.error('Failed to start server:', err);
    process.exit(1);
});
