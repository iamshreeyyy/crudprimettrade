const express = require('express');
const router = express.Router();
const { getLiveQuote } = require('../controllers/marketController');

router.route('/quote/:symbol').get(getLiveQuote);

module.exports = router;