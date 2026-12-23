const fs = require('node:fs');
const path = require('node:path');
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { seedIfEmpty } = require('./seed/seedData');
const { uploadsRoot } = require('./config/upload');
const publicRoutes = require('./routes/publicRoutes');
const adminRoutes = require('./routes/adminRoutes');

seedIfEmpty();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin: process.env.CLIENT_URL ? [process.env.CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'] : true,
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(uploadsRoot));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'Crown Way International API' });
});

app.use('/api/public', publicRoutes);
app.use('/api/admin', adminRoutes);

const clientDist = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    return res.sendFile(path.join(clientDist, 'index.html'));
  });
} else {
  app.get('/', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'Crown Way International API',
      frontendUrl: 'http://localhost:5173',
      healthUrl: 'http://localhost:5000/api/health',
    });
  });
}

app.use((err, _req, res, _next) => {
  console.error(err);
  if (err && err.message) {
    return res.status(400).json({ error: err.message });
  }
  return res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`Crown Way International API running at http://localhost:${PORT}`);
});
