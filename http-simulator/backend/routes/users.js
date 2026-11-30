const express = require('express');

const router = express.Router();

const INITIAL_USERS = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com', role: 'admin' },
  { id: 2, name: 'Bob Smith', email: 'bob@example.com', role: 'user' },
  { id: 3, name: 'Carol Williams', email: 'carol@example.com', role: 'user' }
];

let users = INITIAL_USERS.map(user => ({ ...user }));
let nextUserId = 4;

// GET /api/users - Return all in-memory users
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    count: users.length,
    data: users
  });
});

// GET /api/users/:id - Return a single user by ID
router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const user = users.find(u => u.id === id);

  if (!user) {
    return res.status(404).json({
      success: false,
      error: 'Not Found',
      message: `User with id ${req.params.id} not found`
    });
  }

  return res.status(200).json({
    success: true,
    data: user
  });
});

// POST /api/users - Create a new in-memory user
router.post('/', (req, res) => {
  const { name, email, role } = req.body || {};

  if (!name || !email) {
    return res.status(400).json({
      success: false,
      error: 'Bad Request',
      message: 'Both "name" and "email" fields are required in the JSON body'
    });
  }

  const newUser = {
    id: nextUserId++,
    name: String(name).trim(),
    email: String(email).trim(),
    role: role ? String(role).trim() : 'user'
  };

  users.push(newUser);

  return res.status(201).json({
    success: true,
    message: 'User created successfully',
    data: newUser
  });
});

// PUT /api/users/:id - Update an existing user
router.put('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const userIndex = users.findIndex(u => u.id === id);

  if (userIndex === -1) {
    return res.status(404).json({
      success: false,
      error: 'Not Found',
      message: `User with id ${req.params.id} not found`
    });
  }

  const { name, email, role } = req.body || {};

  if (!name || !email) {
    return res.status(400).json({
      success: false,
      error: 'Bad Request',
      message: 'Both "name" and "email" fields are required in the JSON body'
    });
  }

  users[userIndex] = {
    ...users[userIndex],
    name: String(name).trim(),
    email: String(email).trim(),
    role: role ? String(role).trim() : users[userIndex].role
  };

  return res.status(200).json({
    success: true,
    message: 'User updated successfully',
    data: users[userIndex]
  });
});

// PATCH /api/users/:id - Partially update an existing user
router.patch('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const userIndex = users.findIndex(u => u.id === id);

  if (userIndex === -1) {
    return res.status(404).json({
      success: false,
      error: 'Not Found',
      message: `User with id ${req.params.id} not found`
    });
  }

  const { name, email, role } = req.body || {};
  if (name === undefined && email === undefined && role === undefined) {
    return res.status(400).json({
      success: false,
      error: 'Bad Request',
      message: 'Provide at least one field (name, email, or role) to update'
    });
  }

  users[userIndex] = {
    ...users[userIndex],
    ...(name !== undefined ? { name: String(name).trim() } : {}),
    ...(email !== undefined ? { email: String(email).trim() } : {}),
    ...(role !== undefined ? { role: String(role).trim() } : {})
  };

  return res.status(200).json({
    success: true,
    message: 'User partially updated successfully',
    data: users[userIndex]
  });
});

// PATCH /api/users/:id - Partially update an existing user
router.patch('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const userIndex = users.findIndex(u => u.id === id);

  if (userIndex === -1) {
    return res.status(404).json({
      success: false,
      error: 'Not Found',
      message: `User with id ${req.params.id} not found`
    });
  }

  const { name, email, role } = req.body || {};

  users[userIndex] = {
    ...users[userIndex],
    ...(name !== undefined ? { name: String(name).trim() } : {}),
    ...(email !== undefined ? { email: String(email).trim() } : {}),
    ...(role !== undefined ? { role: String(role).trim() } : {})
  };

  return res.status(200).json({
    success: true,
    message: 'User updated successfully',
    data: users[userIndex]
  });
});

// DELETE /api/users/:id - Remove a user from the in-memory list
router.delete('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const userIndex = users.findIndex(u => u.id === id);

  if (userIndex === -1) {
    return res.status(404).json({
      success: false,
      error: 'Not Found',
      message: `User with id ${req.params.id} not found`
    });
  }

  const [deletedUser] = users.splice(userIndex, 1);

  return res.status(200).json({
    success: true,
    message: 'User deleted successfully',
    data: deletedUser
  });
});

// Helper to restore initial sample dataset for classroom demos
function resetUsers() {
  users = INITIAL_USERS.map(user => ({ ...user }));
  nextUserId = 4;
  return users;
}

module.exports = { usersRouter: router, resetUsers };
