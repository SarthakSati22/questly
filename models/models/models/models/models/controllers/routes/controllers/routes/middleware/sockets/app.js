require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const { sequelize } = require('./models');
const config = require('./config/config');

const authRoutes = require('./routes/auth');
const quizRoutes = require('./routes/quiz');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.send({ ok: true, msg: 'Questly backend' }));

app.use('/api/auth', authRoutes);
app.use('/api/quiz', quizRoutes);

// error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

const server = http.createServer(app);
const io = require('socket.io')(server, { cors: { origin: '*' } });
require('./sockets/gameSocket')(io);

// sync DB then start
(async () => {
  try {
    await sequelize.authenticate();
    console.log('DB connected');
    // WARNING: use sync({ force: true }) only for dev to recreate tables
    await sequelize.sync(); // consider migrations in production
    server.listen(config.port, () => {
      console.log(`Server listening on port ${config.port}`);
    });
  } catch (e) {
    console.error('Failed to start', e);
  }
})();

