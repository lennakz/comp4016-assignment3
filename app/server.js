const express = require('express');
const fs = require('fs');
const fsp = require('fs').promises;
const path = require('path');
const os = require('os');
const { Worker } = require('worker_threads');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 8080;
const DATA_DIR = process.env.DATA_DIR || '/data';
const FILE_PATH = path.join(DATA_DIR, 'saved.txt');

fs.mkdirSync(DATA_DIR, { recursive: true });

app.get('/isAlive', (req, res) => {
  res.status(200).send('true');
});

app.post('/saveString', async (req, res) => {
  try {
    if (!req.body || typeof req.body.data !== 'string') {
      return res.status(400).json({ error: 'Expected JSON body like {"data":"..."}' });
    }
    await fsp.writeFile(FILE_PATH, req.body.data, 'utf8');
    res.status(200).json({ ok: true });
  } catch (err) {
    console.error('saveString error:', err);
    res.status(500).json({ error: 'Failed to save' });
  }
});

app.get('/getString', async (req, res) => {
  try {
    const content = await fsp.readFile(FILE_PATH, 'utf8');
    res.type('text/plain').status(200).send(content);
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      return res.status(404).send('');
    }
    console.error('getString error:', err);
    res.status(500).send('');
  }
});

app.get('/busywait', (req, res) => {
  const ms = 3 * 60 * 1000; // 3 minutes
  const cores = os.cpus().length || 1;
  const workers = [];
  for (let i = 0; i < cores; i++) {
    const worker = new Worker(path.resolve(__dirname, 'worker.js'), { workerData: { ms } });
    worker.on('message', () => {});
    worker.on('error', (e) => console.error('worker error', e));
    worker.on('exit', (code) => {});
    workers.push(worker);
  }
  res.status(200).json({ ok: true, message: `Busy CPU for ${ms/1000}s across ${cores} worker(s)` });
});

app.get('/', (req, res) => {
  res.json({
    ok: true,
    routes: ['/isAlive', '/saveString (POST {"data":"..."})', '/getString', '/busywait']
  });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
