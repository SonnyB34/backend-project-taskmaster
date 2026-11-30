import 'dotenv/config.js';
import express from 'express';
import connectDB from './config/connection.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json()); // lets the server understand JSON

app.get('/', (req, res) => {
  res.send('API is running!');
});

await connectDB();
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
