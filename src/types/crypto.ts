export interface Crypto {
  id: string;
  name: string;
  symbol: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  total_volume: number;
  price_change_percentage_24h: number;
}

export interface CoinDetailData {
  id: string;
  name: string;
  symbol: string;
  market_cap_rank: number;

  image: {
    large: string;
  };

  market_data: {
    current_price: {
      usd: number;
    };

    high_24h: {
      usd: number;
    };

    low_24h: {
      usd: number;
    };

    market_cap: {
      usd: number;
    };

    total_volume: {
      usd: number;
    };

    circulating_supply: number;

    total_supply: number;

    price_change_percentage_24h: number;
  };
}

export interface ChartDataPoint {
  time: string;
  price: number;
}

export interface CoinChartResponse {
  prices: [number, number][];
}