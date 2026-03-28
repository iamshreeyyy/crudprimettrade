// 1. Import the Class (Capital Y)
const YahooFinance = require('yahoo-finance2').default;
const yahooFinance = new YahooFinance({ 
  suppressNotices: ['yahooSurvey'] 
});

const getLiveQuote = async (req, res) => {
  try {
    const { symbol } = req.params;
    
    // Fetch the quote using the new instance
    const quote = await yahooFinance.quote(symbol); 
    
    if (!quote) {
      return res.status(404).json({ success: false, message: 'Symbol not found' });
    }

    res.status(200).json({ 
      success: true, 
      price: quote.regularMarketPrice, 
      name: quote.shortName || quote.longName 
    });
  } catch (err) {
    console.error(`Error fetching ${req.params.symbol}:`, err.message);
    res.status(500).json({ success: false, error: 'Market data unavailable' });
  }
};

module.exports = { getLiveQuote };