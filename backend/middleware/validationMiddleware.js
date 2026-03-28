const { check, validationResult } = require('express-validator');

// 1. The Error Catcher
// If any of our rules fail, this stops the request and sends the exact errors back to React
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }
  next();
};

// 2. Rules for User Registration
const registerValidation = [
  check('name', 'Name is required').not().isEmpty().trim().escape(),
  check('email', 'Please include a valid email').isEmail().normalizeEmail(),
  check('password', 'Password must be at least 6 characters').isLength({ min: 6 })
];

// 3. Rules for Executing a Trade
const tradeValidation = [
  check('symbol', 'Stock symbol is required').not().isEmpty().trim().toUpperCase(),
  check('trade_type', 'Trade type must be BUY or SELL').isIn(['BUY', 'SELL']),
  check('quantity', 'Quantity must be a valid number greater than 0').isFloat({ gt: 0 }),
  check('price', 'Price must be a valid number greater than 0').isFloat({ gt: 0 })
];

module.exports = {
  validate,
  registerValidation,
  tradeValidation
};