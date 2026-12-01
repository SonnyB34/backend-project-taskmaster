import 'dotenv/config.js';
import express from 'express';
import connectDB from './config/connection.js';
import userRoutes from './routes/api/userRoutes.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json()); // lets the server understand JSON

app.get('/', (req, res) => {
  res.send('API is running!');
});

app.use('/api/users', userRoutes);

await connectDB();
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
