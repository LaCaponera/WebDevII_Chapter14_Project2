import express from 'express';
import { fileURLToPath } from 'node:url';
import { client, adoptions } from './db.js';

const app = express();
const projection = { _id: 0 };
const order = { AdoptionDate: 1, AdoptionID: 1 };
app.use(express.static(fileURLToPath(new URL('./public', import.meta.url))));
app.param('id', (req, res, next, value) => {
  if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(Number(value))) {
    return res.status(400).json({ error: 'Enter a positive whole-number ID.' });
  }
  req.recordId = Number(value);
  next();
});
app.get('/api/adoptions', async (req, res) => {
  res.json(await adoptions.find({}, { projection }).sort(order).toArray());
});
app.get('/api/adoptions/university/:id', async (req, res) => {
  res.json(await adoptions.find({ UniversityID: req.recordId }, { projection }).sort(order).toArray());
});
app.get('/api/adoptions/:id', async (req, res) => {
  const result = await adoptions.findOne({ AdoptionID: req.recordId }, { projection });
  if (!result) return res.status(404).json({ error: 'No adoption matches this ID.' });
  res.json(result);
});
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(500).json({ error: 'Could not load the records. Please try again.' });
});
await client.connect();
const port = process.env.PORT || 3000;
app.listen(port, () => console.log('Open http://localhost:' + port));
