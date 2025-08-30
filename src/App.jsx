import { useState, useCallback, useEffect, useRef } from 'react';

// Custom hook to fetch currency data from an API.
// This hook is responsible for fetching and managing the state of currency exchange rates.
const useCurrencyInfo = (currency) => {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`https://api.frankfurter.app/latest?from=${currency}`);
        if (!res.ok) {
          throw new Error('Network response was not ok');
        }
        const apiData = await res.json();
        setData(apiData.rates);
      } catch (err) {
        setError(err);
        console.error("Failed to fetch currency data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [currency]);

  return { data, loading, error };
};

// Reusable InputBox component for currency selection and amount input.
const InputBox = ({
  label,
  amount,
  onAmountChange,
  onCurrencyChange,
  currencyOptions = [],
  selectedCurrency = "usd",
  amountDisabled = false
}) => {
  const inputId = useRef(`${label}-${Math.random().toString(36).substr(2, 9)}`);
  
  const currencyFlag = {
    usd: '🇺🇸', eur: '🇪🇺', gbp: '🇬🇧', jpy: '🇯🇵', aud: '🇦🇺', cad: '🇨🇦', chf: '🇨🇭',
    cny: '🇨🇳', hkd: '🇭🇰', nzd: '🇳🇿', krw: '🇰🇷', sgd: '🇸🇬', thb: '🇹🇭', mxn: '🇲🇽',
    sek: '🇸🇪', nok: '🇳🇴', rub: '🇷🇺', brl: '🇧🇷', pln: '🇵🇱', myr: '🇲🇾', php: '🇵🇭',
    twd: '🇹🇼', zar: '🇿🇦', dkk: '🇩🇰', czk: '🇨🇿', hu: '🇭🇺', idr: '🇮🇩', ils: '🇮🇱',
    inr: '🇮🇳', isk: '🇮🇸', bgn: '🇧🇬', hrk: '🇭🇷', ron: '🇷🇴', try: '🇹🇷',
  };

  return (
    <div className="bg-white/50 p-3 rounded-xl text-sm flex shadow-inner transition-all duration-300 transform hover:scale-105 backdrop-blur-sm">
      <div className="w-1/2">
        <label htmlFor={inputId.current} className="text-gray-700 mb-2 inline-block font-semibold">
          {label}
        </label>
        <input
          id={inputId.current}
          type="number"
          className="outline-none w-full bg-transparent py-1.5 focus:ring-2 focus:ring-blue-500 rounded-md transition-all duration-200"
          placeholder="Amount"
          disabled={amountDisabled}
          value={amount}
          onChange={(e) => onAmountChange && onAmountChange(Number(e.target.value))}
        />
      </div>
      <div className="w-1/2 flex flex-wrap justify-end text-right">
        <p className="text-gray-700 mb-2 w-full font-semibold">Currency Type</p>
        <select
          className="rounded-lg px-1 py-1 bg-white/70 cursor-pointer outline-none font-medium text-gray-800 transition-all duration-200 hover:bg-gray-200"
          value={selectedCurrency}
          onChange={(e) => onCurrencyChange && onCurrencyChange(e.target.value)}
        >
          {currencyOptions.map((currency) => (
            <option key={currency} value={currency}>
              {currencyFlag[currency] ? `${currencyFlag[currency]} ` : ''}{currency.toUpperCase()}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

// Main App component
function App() {
  const [amount, setAmount] = useState(1);
  const [from, setFrom] = useState('usd');
  const [to, setTo] = useState('inr');
  const [convertedAmount, setConvertedAmount] = useState(0);

  const { data: currencyInfo, loading, error } = useCurrencyInfo(from);
  const options = Object.keys(currencyInfo);

  const swap = () => {
    setFrom(to);
    setTo(from);
    setAmount(convertedAmount);
    setConvertedAmount(amount);
  };

  const convert = () => {
    if (currencyInfo[to]) {
      setConvertedAmount(Math.round(amount * currencyInfo[to] * 100) / 100);
    }
  };

  useEffect(() => {
    convert();
  }, [amount, from, to, currencyInfo]);

  // Emojis to be used in the background
  const backgroundEmojis = ['💰', '💵', '💶', '💷', '💴', '💸', '📈', '📉', '💲', '💹', '🏦'];
  
  const generateRandomEmojis = () => {
    const emojis = [];
    for (let i = 0; i < 20; i++) {
      const emoji = backgroundEmojis[Math.floor(Math.random() * backgroundEmojis.length)];
      emojis.push({
        symbol: emoji,
        left: `${Math.random() * 100}vw`,
        animationDelay: `${Math.random() * 5}s`,
        animationDuration: `${10 + Math.random() * 10}s`,
        fontSize: `${1 + Math.random()}rem`,
      });
    }
    return emojis;
  };

  const [floatingEmojis, setFloatingEmojis] = useState(generateRandomEmojis);

  return (
    <>
      <style>
        {`
          @keyframes gradient-animation {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }
          .animated-gradient-bg {
            background: linear-gradient(-45deg, #e0c3fc, #8ec5fc, #c3e0fc);
            background-size: 400% 400%;
            animation: gradient-animation 15s ease infinite;
          }
          @keyframes float-up {
            from {
              transform: translateY(100vh) scale(0.5) rotate(0deg);
              opacity: 0;
            }
            to {
              transform: translateY(-100vh) scale(1) rotate(180deg);
              opacity: 1;
            }
          }
          .floating-emoji {
            position: absolute;
            bottom: -50px;
            pointer-events: none;
            animation: float-up linear infinite;
          }
        `}
      </style>
      <div className='w-full h-screen flex flex-wrap justify-center items-center animated-gradient-bg p-4 font-sans relative overflow-hidden'>
        <div className="absolute inset-0 z-0 pointer-events-none">
          {floatingEmojis.map((emoji, index) => (
            <span
              key={index}
              className="floating-emoji"
              style={{
                left: emoji.left,
                animationDelay: emoji.animationDelay,
                animationDuration: emoji.animationDuration,
                fontSize: emoji.fontSize,
              }}
            >
              {emoji.symbol}
            </span>
          ))}
        </div>
        <div className='w-full'>
          <div className='w-full max-w-lg mx-auto border border-white/20 rounded-3xl p-6 shadow-2xl bg-white/30 backdrop-blur-md transition-all duration-300 hover:shadow-gray-500 relative z-10 overflow-hidden'>
            <div className="absolute inset-0 z-0 bg-white/10 rounded-3xl opacity-0 transition-opacity duration-300 hover:opacity-100 animate-pulse"></div>
            <h1 className="text-4xl font-extrabold text-center mb-6 text-indigo-900 drop-shadow-lg">
              <span role="img" aria-label="globe">🌐</span> Currency Converter
            </h1>
            <form onSubmit={(e) => {
              e.preventDefault();
            }}>
              <div className='w-full mb-4 relative z-10'>
                <InputBox
                  label="From"
                  amount={amount}
                  currencyOptions={options}
                  onCurrencyChange={(currency) => setFrom(currency)}
                  onAmountChange={(amount) => setAmount(amount)}
                  selectedCurrency={from}
                />
              </div>
              <div className='relative w-full h-1 my-6 z-10'>
                <button
                  type="button"
                  className='absolute left-1/2 -translate-x-1/2 -translate-y-1/2 border-2 border-white rounded-full bg-indigo-500 text-white p-3 shadow-lg transition-all duration-200 hover:bg-indigo-600 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-white'
                  onClick={swap}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h18M16.5 3l4.5 4.5m0 0L16.5 12M21 7.5H3" />
                  </svg>
                </button>
              </div>
              <div className='w-full mb-6 relative z-10'>
                <InputBox
                  label="To"
                  currencyOptions={options}
                  amount={convertedAmount}
                  onCurrencyChange={(currency) => setTo(currency)}
                  selectedCurrency={to}
                  amountDisabled
                />
              </div>
              <button
                type='submit'
                className='w-full bg-indigo-600 text-white font-extrabold py-4 rounded-xl shadow-lg transition-all duration-300 hover:bg-indigo-700 hover:shadow-xl active:scale-95'
              >
                Convert {from.toUpperCase()} to {to.toUpperCase()}
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

export default App;
