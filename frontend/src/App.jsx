import { useState, useEffect } from 'react';

function App() {
  // --- AUTHENTICATION STATE ---
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);
  const [isLoginView, setIsLoginView] = useState(true);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authError, setAuthError] = useState('');

  // --- DASHBOARD STATE ---
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [symbol, setSymbol] = useState('');
  const [tradeType, setTradeType] = useState('BUY');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [livePrice, setLivePrice] = useState(null);
  const [companyName, setCompanyName] = useState('');
  const [isFetchingMarket, setIsFetchingMarket] = useState(false);

  // ==========================================
  // AUTHENTICATION LOGIC
  // ==========================================
  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    
    const endpoint = isLoginView ? '/api/auth/login' : '/api/auth/register';
    const payload = isLoginView 
      ? { email: authEmail, password: authPassword }
      : { name: authName, email: authEmail, password: authPassword };

    try {
      const response = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const result = await response.json();
      
      if (result.success) {
        localStorage.setItem('token', result.data.token);
        localStorage.setItem('user', JSON.stringify(result.data));
        setToken(result.data.token);
        setUser(result.data);
      } else {
        // --- SMART ERROR HANDLING ADDED HERE ---
        // 1. Check if express-validator sent an array of specific errors (like the 6-character password rule)
        if (result.errors && result.errors.length > 0) {
          setAuthError(result.errors[0].msg); 
        } 
        // 2. Otherwise, fall back to standard backend messages (like "User already exists")
        else {
          setAuthError(result.message || 'Authentication failed');
        }
      }
    } catch (err) {
      setAuthError('Server connection error. Is the backend running?');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setTrades([]);
  };

  // ==========================================
  // DASHBOARD LOGIC (Protected Routes)
  // ==========================================
  const fetchTrades = async () => {
    if (!token || !user) return;
    try {
      const response = await fetch(`http://localhost:5000/api/trades/user/${user.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const result = await response.json();
      if (result.success) setTrades(result.data);
    } catch (error) {
      if (error.status === 401) handleLogout(); 
      console.error("Failed to fetch trades:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchTrades();
  }, [token]);

  // Live Market Debounce Effect
  useEffect(() => {
    if (symbol.length < 2) {
      setLivePrice(null);
      setCompanyName('');
      return;
    }
    setIsFetchingMarket(true);
    const delayDebounceFn = setTimeout(async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/market/quote/${symbol}`);
        const result = await response.json();
        if (result.success) {
          setLivePrice(result.price);
          setCompanyName(result.name);
          setPrice(result.price); 
        } else {
          setLivePrice(null);
          setCompanyName('Symbol not found');
        }
      } catch (err) {
        console.error("Live data error", err);
      } finally {
        setIsFetchingMarket(false);
      }
    }, 800);
    return () => clearTimeout(delayDebounceFn);
  }, [symbol]);

  const handleExecuteTrade = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const newTrade = {
      user_id: user.id,
      symbol: symbol.toUpperCase(),
      trade_type: tradeType,
      quantity: parseFloat(quantity),
      price: parseFloat(price)
    };

    try {
      const response = await fetch('http://localhost:5000/api/trades', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newTrade)
      });
      
      const result = await response.json();
      if (result.success) {
        setSymbol('');
        setQuantity('');
        setPrice('');
        setLivePrice(null);
        setCompanyName('');
        fetchTrades(); 
      }
    } catch (error) {
      console.error("Error executing trade:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTrade = async (tradeId) => {
    if (!window.confirm("Are you sure you want to cancel this trade?")) return;

    try {
      const response = await fetch(`http://localhost:5000/api/trades/${tradeId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });
      
      const result = await response.json();
      
      if (result.success) {
        fetchTrades(); 
      }
    } catch (error) {
      console.error("Error deleting trade:", error);
    }
  };

  // ==========================================
  // UI RENDER: AUTHENTICATION SCREEN
  // ==========================================
  if (!token) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center font-sans text-gray-100 bg-gray-950 p-4">
        <div className="w-full max-w-md bg-gray-900 p-8 rounded-xl border border-gray-800 shadow-2xl">
          <h1 className="text-4xl font-bold text-emerald-400 text-center mb-2">PrimeTrade</h1>
          <p className="text-gray-400 text-center mb-8">
            {isLoginView ? 'Welcome back to the terminal.' : 'Create your trading account.'}
          </p>

          {authError && <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded mb-4 text-sm text-center">{authError}</div>}

          <form onSubmit={handleAuth} className="space-y-4">
            {!isLoginView && (
              <div>
                <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wide">Full Name</label>
                <input type="text" required value={authName || ''} onChange={(e) => setAuthName(e.target.value)} className="w-full bg-gray-950 border border-gray-700 rounded p-3 text-white focus:outline-none focus:border-emerald-500" placeholder="John Doe" />
              </div>
            )}
            <div>
              <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wide">Email</label>
              <input type="email" required value={authEmail || ''} onChange={(e) => setAuthEmail(e.target.value)} className="w-full bg-gray-950 border border-gray-700 rounded p-3 text-white focus:outline-none focus:border-emerald-500" placeholder="trader@example.com" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wide">Password</label>
              <input type="password" required value={authPassword || ''} onChange={(e) => setAuthPassword(e.target.value)} className="w-full bg-gray-950 border border-gray-700 rounded p-3 text-white focus:outline-none focus:border-emerald-500" placeholder="••••••••" />
            </div>
            <button type="submit" className="w-full mt-4 bg-emerald-500 hover:bg-emerald-600 text-gray-950 font-bold py-3 px-4 rounded transition duration-200">
              {isLoginView ? 'Access Terminal' : 'Initialize Account'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-500">
            {isLoginView ? "Don't have an account? " : "Already have an account? "}
            <button onClick={() => setIsLoginView(!isLoginView)} className="text-emerald-400 hover:text-emerald-300 font-semibold underline decoration-emerald-500/30 underline-offset-4">
              {isLoginView ? 'Register here' : 'Login here'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // UI RENDER: SECURE DASHBOARD
  // ==========================================
  return (
    <div className="min-h-screen p-8 font-sans text-gray-100 bg-gray-950">
      <header className="mb-8 border-b border-gray-800 pb-6 flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-bold text-emerald-400 tracking-tight">PrimeTrade</h1>
          <p className="text-gray-400 mt-1">Welcome back, {user?.name}</p>
        </div>
        <div className="text-right flex flex-col items-end">
          <p className="text-sm text-gray-500">Total Invested Capital</p>
          <p className="text-2xl font-semibold font-mono text-white mb-2">
            ${trades.reduce((sum, trade) => sum + (trade.price * trade.quantity), 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <button onClick={handleLogout} className="text-xs text-gray-500 hover:text-red-400 transition border border-gray-800 hover:border-red-400/50 rounded px-3 py-1">
            Logout
          </button>
        </div>
      </header>
      
      <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Trades List */}
        <div className="lg:col-span-2 bg-gray-900 p-6 rounded-xl border border-gray-800 shadow-xl">
          <h2 className="text-xl font-semibold mb-4 text-gray-200 border-b border-gray-800 pb-2">Trade History</h2>
          {loading ? (
            <p className="text-gray-500 animate-pulse">Loading secure portfolio data...</p>
          ) : trades.length === 0 ? (
            <p className="text-gray-500">No trades found. Execute a new order to get started!</p>
          ) : (
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
              {trades.map((trade) => (
                <div key={trade.id} className="flex justify-between items-center bg-gray-950 p-4 rounded border border-gray-800 transition hover:border-gray-600">
                  <div>
                    <span className={`font-bold mr-3 ${trade.trade_type === 'BUY' ? 'text-emerald-500' : 'text-red-500'}`}>
                      {trade.trade_type}
                    </span>
                    <span className="font-bold text-white tracking-wider">{trade.symbol}</span>
                  </div>
                  <div className="text-right font-mono flex flex-col items-end">
                    <p className="text-gray-300">{trade.quantity} shares @ ${trade.price}</p>
                    <div className="flex items-center mt-1 space-x-3">
                      <p className="text-xs text-gray-500">
                        {new Date(trade.trade_date).toLocaleString()}
                      </p>
                      <button 
                        onClick={() => handleDeleteTrade(trade.id)}
                        className="text-xs text-red-500 hover:text-red-400 hover:underline bg-red-500/10 px-2 py-0.5 rounded transition"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Order Execution Form */}
        <div className="bg-gray-900 p-6 rounded-xl border border-gray-800 shadow-xl h-fit">
          <h2 className="text-xl font-semibold mb-4 text-emerald-400">New Order</h2>
          <div className="h-16 mb-2"> 
            {isFetchingMarket && <p className="text-xs text-emerald-500 animate-pulse mt-2">Connecting to live market...</p>}
            {companyName && !isFetchingMarket && (
              <div className="p-3 bg-emerald-900/20 border border-emerald-800/50 rounded-lg">
                <p className="text-xs text-gray-400 truncate">{companyName}</p>
                {livePrice && <p className="text-lg font-mono text-emerald-400">${livePrice.toFixed(2)}</p>}
              </div>
            )}
          </div>

          <form onSubmit={handleExecuteTrade} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wide">Symbol</label>
              <input type="text" required placeholder="e.g. NVDA" value={symbol || ''} onChange={(e) => setSymbol(e.target.value)} className="w-full bg-gray-950 border border-gray-700 rounded p-2 text-white focus:outline-none focus:border-emerald-500 uppercase"/>
            </div>
            <div className="flex space-x-2">
              <button type="button" onClick={() => setTradeType('BUY')} className={`flex-1 py-2 rounded font-bold transition ${tradeType === 'BUY' ? 'bg-emerald-500 text-gray-950' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>BUY</button>
              <button type="button" onClick={() => setTradeType('SELL')} className={`flex-1 py-2 rounded font-bold transition ${tradeType === 'SELL' ? 'bg-red-500 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>SELL</button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wide">Quantity</label>
                <input type="number" step="0.01" required placeholder="0.00" value={quantity || ''} onChange={(e) => setQuantity(e.target.value)} className="w-full bg-gray-950 border border-gray-700 rounded p-2 text-white focus:outline-none focus:border-emerald-500"/>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wide">Price ($)</label>
                <input type="number" step="0.01" required value={price || ''} onChange={(e) => setPrice(e.target.value)} className="w-full bg-gray-950 border border-gray-700 rounded p-2 text-white focus:outline-none focus:border-emerald-500"/>
              </div>
            </div>
            <button type="submit" disabled={isSubmitting || !price} className="w-full mt-4 bg-emerald-500 hover:bg-emerald-600 text-gray-950 font-bold py-3 px-4 rounded transition duration-200 disabled:opacity-50">
              {isSubmitting ? 'Processing...' : 'Execute Trade'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default App;