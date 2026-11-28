import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRoutes         from './routes/auth.js';
import companiesRoutes    from './routes/companies.js';
import modulesRoutes      from './routes/modules.js';
import participantsRoutes from './routes/participants.js';
import progressRoutes     from './routes/progress.js';
import dashboardRoutes    from './routes/dashboard.js';
import adminsRoutes       from './routes/admins.js';
import campaignsRoutes      from './routes/campaigns.js';
import certificatesRoutes   from './routes/certificates.js';
import employeesRoutes      from './routes/employees.js';
import groupsRoutes         from './routes/groups.js';
import phishingRoutes       from './routes/phishing.js';
import phishTrackRoutes     from './routes/phishTrack.js';
import employeePortalRoutes from './routes/employeePortal.js';
import { startScheduler }   from './scheduler.js';

const app  = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.FRONTEND_URL || '*', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth',          authRoutes);
app.use('/api/companies',     companiesRoutes);
app.use('/api/modules',       modulesRoutes);
app.use('/api/participants',  participantsRoutes);
app.use('/api/progress',      progressRoutes);
app.use('/api/dashboard',     dashboardRoutes);
app.use('/api/admins',        adminsRoutes);
app.use('/api/campaigns',     campaignsRoutes);
app.use('/api/certificates',  certificatesRoutes);
app.use('/api/employees',     employeesRoutes);
app.use('/api/groups',        groupsRoutes);
app.use('/api/phishing',        phishingRoutes);
app.use('/api/employee-portal', employeePortalRoutes);
app.use('/phish',               phishTrackRoutes);

app.get('/api/health', (_, res) => res.json({ ok: true, time: new Date() }));

const server = app.listen(PORT, () => {
  console.log(`вњ… API http://localhost:${PORT}`);
  startScheduler();
});

// Vite proxy ECONNRESET-in qarЕџД±sД±nД± alД±r
server.keepAliveTimeout = 65000;
server.headersTimeout   = 66000;

