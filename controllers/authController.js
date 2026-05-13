const fs      = require('fs');
const path    = require('path');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { SECRET } = require('../middleware/auth');

const FILE  = path.join(__dirname, '../data/users.json');
const read  = () => JSON.parse(fs.readFileSync(FILE, 'utf-8'));
const write = (d) => fs.writeFileSync(FILE, JSON.stringify(d, null, 2));

exports.register = async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ error: 'All fields required' });

  const users = read();
  if (users.find(u => u.email === email))
    return res.status(409).json({ error: 'Email already registered' });

  const hashed = await bcrypt.hash(password, 10);
  const user   = {
    id: uuidv4(), name, email,
    password: hashed,
    role: 'user',
    wishlist: [],
    addresses: [],
    createdAt: new Date().toISOString()
  };
  users.push(user);
  write(users);

  const token = jwt.sign({ id: user.id, name, email, role: user.role }, SECRET, { expiresIn: '7d' });
  res.status(201).json({ token, user: { id: user.id, name, email, role: user.role } });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: 'Email and password required' });

  const users = read();
  const user  = users.find(u => u.email === email);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const match = await bcrypt.compare(password, user.password);
  if (!match)  return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign({ id: user.id, name: user.name, email, role: user.role }, SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email, role: user.role } });
};

exports.me = (req, res) => {
  const users = read();
  const user  = users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const { password, ...safe } = user;
  res.json(safe);
};