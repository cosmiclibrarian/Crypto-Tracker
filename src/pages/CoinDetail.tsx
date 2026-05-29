import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";

import {
  CartesianGrid,
  LineChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Line,
  Tooltip,
} from "recharts";

import { fetchChartData, fetchCoinData } from "../api/coinGeko";

import { formatPrice } from "../utils/formatter";

import type { CoinDetailData, ChartDataPoint } from "../types/crypto";

export const CoinDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [coin, setCoin] = useState<CoinDetailData | null>(null);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);

  const [coinLoading, setCoinLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    loadCoinData();
    loadChartData();
  }, [id]);

  const loadCoinData = async () => {
    if (!id) return;

    try {
      setCoinLoading(true);

      const data = await fetchCoinData(id);
      setCoin(data);
    } catch (err) {
      console.error("Error fetching coin:", err);
    } finally {
      setCoinLoading(false);
    }
  };

  const loadChartData = async () => {
    if (!id) return;

    try {
      setChartLoading(true);

      const data = await fetchChartData(id);

      console.log("Chart API response:", data);

      if (!data?.prices || !Array.isArray(data.prices)) {
        console.error("Invalid chart data:", data);
        setChartData([]);
        return;
      }

      const formattedData: ChartDataPoint[] = data.prices.map(
        ([timestamp, price]) => ({
          time: new Date(timestamp).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
          price: price, // keep as number (IMPORTANT for Recharts)
        }),
      );

      setChartData(formattedData);
    } catch (err) {
      console.error("Error fetching chart:", err);
      setChartData([]);
    } finally {
      setChartLoading(false);
    }
  };

  if (coinLoading || chartLoading) {
    return (
      <div className="app">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading coin data...</p>
        </div>
      </div>
    );
  }

  if (!coin) {
    return (
      <div className="app">
        <div className="no-results">
          <p>Coin not found</p>
          <button onClick={() => navigate("/")}>Go Back</button>
        </div>
      </div>
    );
  }

  const priceChange = coin.market_data.price_change_percentage_24h || 0;

  const isPositive = priceChange >= 0;

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div className="logo-section">
            <h1>🚀 Crypto Tracker</h1>
            <p>Real-time cryptocurrency prices and market data</p>
          </div>

          <button onClick={() => navigate("/")} className="back-button">
            ← Back to List
          </button>
        </div>
      </header>

      <div className="coin-detail">
        <div className="coin-header">
          <div className="coin-title">
            <img src={coin.image.large} alt={coin.name} />

            <div>
              <h1>{coin.name}</h1>
              <p className="symbol">{coin.symbol.toUpperCase()}</p>
            </div>
          </div>

          <span className="rank">Rank #{coin.market_cap_rank}</span>
        </div>

        <div className="coin-price-section">
          <div className="current-price">
            <h2>{formatPrice(coin.market_data.current_price.usd)}</h2>

            <span
              className={`change-badge ${isPositive ? "positive" : "negative"}`}
            >
              {isPositive ? "↑" : "↓"} {Math.abs(priceChange).toFixed(2)}%
            </span>
          </div>
        </div>

        <div className="chart-section">
          <h3>Price Chart (7 Days)</h3>

          {chartData.length < 2 ? (
            <p>Loading chart...</p>
          ) : (
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />

                <XAxis dataKey="time" />

                <YAxis domain={["auto", "auto"]} />

                <Tooltip />

                <Line
                  type="monotone"
                  dataKey="price"
                  stroke="#ADD8E6"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
};
