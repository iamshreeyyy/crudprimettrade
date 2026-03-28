const express = require('express');
const router = express.Router();

const { 
  createUser, 
  getAllUsers, 
  updateUser, 
  deleteUser 
} = require('../controllers/userController');

// Routes for /api/users
router.route('/')
  .post(createUser)
  .get(getAllUsers);

// Routes for /api/users/:id
router.route('/:id')
  .put(updateUser)
  .delete(deleteUser);

module.exports = router;