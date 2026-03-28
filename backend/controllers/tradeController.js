const pool = require('../config/db');

// @desc    Create a new trade
// @route   POST /api/trades
const createTrade = async (req, res) => {
  try {
    const { symbol, trade_type, quantity, price } = req.body;
    // We pull the user ID securely from the JWT token, NOT from the frontend body
    const userId = req.user.id; 

    const newTrade = await pool.query(
      'INSERT INTO trades (user_id, symbol, trade_type, quantity, price) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [userId, symbol, trade_type, quantity, price]
    );

    res.status(201).json({
      success: true,
      data: newTrade.rows[0]
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

// @desc    Get all trades for a user
// @route   GET /api/trades/user/:userId
const getUserTrades = async (req, res) => {
  try {
    // Force the query to use the ID from the token so users can't fetch other people's trades
    const userId = req.user.id;

    const trades = await pool.query(
      'SELECT * FROM trades WHERE user_id = $1 ORDER BY trade_date DESC',
      [userId]
    );

    res.status(200).json({
      success: true,
      data: trades.rows
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

// @desc    Delete a trade
// @route   DELETE /api/trades/:id
const deleteTrade = async (req, res) => {
  try {
    const tradeId = req.params.id;
    const userId = req.user.id; 

    // Delete the trade ONLY if the trade ID matches AND it belongs to the logged-in user
    const result = await pool.query(
      'DELETE FROM trades WHERE id = $1 AND user_id = $2 RETURNING *',
      [tradeId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Trade not found or not authorized to delete' });
    }

    res.status(200).json({ success: true, message: 'Trade deleted successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

// Export all three functions so tradeRoutes.js can see them!
module.exports = { createTrade, getUserTrades, deleteTrade };