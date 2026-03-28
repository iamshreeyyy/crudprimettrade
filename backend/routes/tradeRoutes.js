const express = require('express');
const router = express.Router();

// 1. Import the controllers
const { createTrade, getUserTrades, deleteTrade } = require('../controllers/tradeController');

// 2. Import the bouncer (Auth) and the shield (Validation)
const { protect } = require('../middleware/authMiddleware');
const { tradeValidation, validate } = require('../middleware/validationMiddleware');

// Route 1: Create a new trade (Protected & Validated)
router.route('/')
  .post(protect, tradeValidation, validate, createTrade);

// Route 2: Get all trades for a specific user (Protected)
router.route('/user/:userId')
  .get(protect, getUserTrades);

// Route 3: Delete a specific trade (Protected)
router.route('/:id')
  .delete(protect, deleteTrade);

module.exports = router;