import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { chatRouter } from './routes/chat.js';
import { reportRouter } from './routes/report.js';
import { dataRouter } from './routes/data.js';

const app = express();
const PORT = 3001;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json({ limit: '4mb' }));

app.use('/api/chat', chatRouter);
app.use('/api/report', reportRouter);
app.use('/api/sessions', dataRouter);

app.listen(PORT, () => {
  const provider = process.env.ACTIVE_PROVIDER || 'primary';
  const model = provider === 'fallback'
    ? process.env.FALLBACK_MODEL
    : process.env.PRIMARY_MODEL;
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Active provider: ${provider} | model: ${model}`);
});
