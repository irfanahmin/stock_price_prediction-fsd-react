import React, { useState, useEffect } from "react";
import axios from "axios";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const App = () => {
  const [symbol, setSymbol] = useState("");
  const [stockData, setStockData] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [watchlist, setWatchlist] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchWatchlist();
  }, []);

  const fetchStockData = async () => {
    try {
      const { data } = await axios.get(`http://localhost:5000/api/stocks/${symbol}`);
      setStockData(data);
      setError("");

      const historyRes = await axios.get(`http://localhost:5000/api/stocks/history/${symbol}`);
      const labels = historyRes.data.map((item) => item.date).reverse();
      const prices = historyRes.data.map((item) => item.close).reverse();

      setChartData({
        labels,
        datasets: [{
          label: `${symbol} Stock Price`,
          data: prices,
          borderColor: "rgb(75, 192, 192)",
          tension: 0.1,
          fill: false,
        }],
      });
    } catch (err) {
      console.error("❌ Error fetching stock data:", err.message);
      setError("Failed to fetch stock data.");
      setStockData(null);
      setChartData(null);
    }
  };

  const fetchWatchlist = async () => {
    try {
      const { data } = await axios.get("http://localhost:5000/api/watchlist");
      setWatchlist(data);
    } catch (err) {
      console.error("❌ Error fetching watchlist:", err.message);
    }
  };

  const addToWatchlist = async () => {
    if (!symbol) return alert("Please enter a stock symbol");
    if (!stockData?.price?.longName) return alert("Stock data is not valid");

    try {
      console.log('symbol:', symbol);
      console.log('stockData:', stockData);
      
      await axios.post("http://localhost:5000/api/watchlist", {
        symbol,
        name: stockData?.price?.longName,
      });
      fetchWatchlist();
      alert("✅ Added to watchlist!");
    } catch (err) {
      console.error("❌ Error adding to watchlist:", err.message);
      alert("Failed to add stock.");
    }
  };

  const removeFromWatchlist = async (symbolToRemove) => {
    try {
      await axios.delete(`http://localhost:5000/api/watchlist/${symbolToRemove}`);
      fetchWatchlist();
      alert("✅ Removed from watchlist!");
    } catch (err) {
      console.error("❌ Error removing from watchlist:", err.message);
      alert("Failed to remove stock.");
    }
  };

  return (
    <div style={{ textAlign: "center", padding: "50px" }}>
      <h1>📈 Stock Market Tracker</h1>
      <input
        type="text"
        placeholder="Enter Stock Symbol (e.g., AAPL)"
        value={symbol}
        onChange={(e) => setSymbol(e.target.value.toUpperCase())}
        style={{ padding: "10px", fontSize: "16px", marginRight: "10px" }}
      />
      <button onClick={fetchStockData} style={{ padding: "10px", fontSize: "16px" }}>
        Get Stock Data
      </button>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {stockData && (
        <div style={{ marginTop: "20px" }}>
          <h2>{stockData.price?.longName} ({stockData.price?.symbol})</h2>
          <p>💰 Price: ${stockData.price?.regularMarketPrice}</p>
          <p>📈 High: ${stockData.summaryDetail?.dayHigh}</p>
          <p>📉 Low: ${stockData.summaryDetail?.dayLow}</p>
          <button onClick={addToWatchlist} style={{ padding: "10px", fontSize: "16px", marginTop: "10px" }}>
            ⭐ Add to Watchlist
          </button>
        </div>
      )}

      {chartData && (
        <div style={{ width: "80%", margin: "auto", marginTop: "20px" }}>
          <h2>📊 Stock Price Trend</h2>
          <Line data={chartData} />
        </div>
      )}

      <div style={{ marginTop: "40px" }}>
        <h2>📌 My Watchlist</h2>
        {watchlist.length === 0 ? (
          <p>No stocks in watchlist</p>
        ) : (
          <ul style={{ listStyleType: "none", padding: 0 }}>
            {watchlist.map((stock) => (
              <li key={stock.symbol} style={{ marginBottom: "10px" }}>
                <strong>{stock.name} ({stock.symbol})</strong>
                <button
                  onClick={() => removeFromWatchlist(stock.symbol)}
                  style={{
                    marginLeft: "10px",
                    padding: "5px",
                    backgroundColor: "red",
                    color: "white",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  ❌ Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default App;
