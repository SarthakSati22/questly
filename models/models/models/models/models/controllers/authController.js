const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { User } = require('../models');
const config = require('../config/config');

async function register(req, res) {
  const { username, email, password } = req.body;
  if (!username || !email || !password) return res.status(400).json({ error: 'Missing fields' });
  const exists = await User.findOne({ where: { [User.sequelize.Op.or]: [{ email }, { username }] } });
  if (exists) return res.status(409).json({ error: 'User or email already exists' });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ username, email, passwordHash });
  const token = jwt.sign({ id: user.id }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
  res.json({ token, user: { id: user.id, username: user.username, email: user.email } });
}

async function login(req, res) {
  const { usernameOrEmail, password } = req.body;
  if (!usernameOrEmail || !password) return res.status(400).json({ error: 'Missing fields' });
  const user = await User.findOne({ where: { [User.sequelize.Op.or]: [{ email: usernameOrEmail }, { username: usernameOrEmail }] } });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const ok = await user.validatePassword(password);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ id: user.id }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
  res.json({ token, user: { id: user.id, username: user.username, email: user.email } });
}

module.exports = { register, login };

