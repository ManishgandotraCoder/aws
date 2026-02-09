import express from 'express';
import path from 'path';
import fs from 'fs';

const app = express();
const PORT = process.env.PORT || 4000;

// Path to React build (differs for ts-node vs compiled: node-app vs node-app/dist)
const isCompiled = path.basename(__dirname) === 'dist';
const frontendBuildPath = isCompiled
  ? path.resolve(__dirname, '../../react-app/build')
  : path.resolve(__dirname, '../react-app/build');

app.use(express.json());

// API routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Serve React build
if (fs.existsSync(frontendBuildPath)) {
  app.use(express.static(frontendBuildPath));

  // SPA fallback - serve index.html for client-side routes (runs if static didn't serve a file)
  app.use((req, res) => {
    res.sendFile(path.join(frontendBuildPath, 'index.html'));
  });
} else {
  console.warn(`Frontend build not found at ${frontendBuildPath}. Run "npm run build" in react-app first.`);
  app.get('/', (req, res) => {
    res.json({ message: 'API running. Build the React app to serve the frontend.' });
  });
}

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
}).on('error', (err: NodeJS.ErrnoException) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Try a different port.`);
  } else {
    console.error('Server error:', err);
  }
  process.exit(1);
});
