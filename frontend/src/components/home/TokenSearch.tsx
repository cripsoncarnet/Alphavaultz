"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useResearchStore } from "@/stores/researchStore";
import type { CoinListItem } from "@/types/research";

// Top coins for quick access - fallback when offline
const TOP_COINS: CoinListItem[] = [
  { id: 'bitcoin', symbol: 'btc', name: 'Bitcoin', market_cap_rank: 1, image: 'https://coin-images.coingecko.com/coins/images/1/large/bitcoin.png?1696501400' },
  { id: 'ethereum', symbol: 'eth', name: 'Ethereum', market_cap_rank: 2, image: 'https://coin-images.coingecko.com/coins/images/279/large/ethereum.png?1696501628' },
  { id: 'tether', symbol: 'usdt', name: 'Tether', market_cap_rank: 3, image: 'https://coin-images.coingecko.com/coins/images/325/large/Tether.png?1696501661' },
  { id: 'binancecoin', symbol: 'bnb', name: 'BNB', market_cap_rank: 4, image: 'https://coin-images.coingecko.com/coins/images/825/large/bnb-icon2_2x.png?1696501970' },
  { id: 'solana', symbol: 'sol', name: 'Solana', market_cap_rank: 5, image: 'https://coin-images.coingecko.com/coins/images/4128/large/solana.png?1718769756' },
  { id: 'ripple', symbol: 'xrp', name: 'XRP', market_cap_rank: 6, image: 'https://coin-images.coingecko.com/coins/images/44/large/xrp-symbol-white-128.png?1696501442' },
  { id: 'usd-coin', symbol: 'usdc', name: 'USDC', market_cap_rank: 7, image: 'https://coin-images.coingecko.com/coins/images/6319/large/USDC.png?1769615602' },
  { id: 'dogecoin', symbol: 'doge', name: 'Dogecoin', market_cap_rank: 8, image: 'https://coin-images.coingecko.com/coins/images/5/large/dogecoin.png?1696501409' },
  { id: 'cardano', symbol: 'ada', name: 'Cardano', market_cap_rank: 9, image: 'https://coin-images.coingecko.com/coins/images/975/large/cardano.png?1696502090' },
  { id: 'tron', symbol: 'trx', name: 'TRON', market_cap_rank: 10, image: 'https://coin-images.coingecko.com/coins/images/1094/large/photo_2026-04-13_09-59-16.png?1776048311' },
  { id: 'avalanche-2', symbol: 'avax', name: 'Avalanche', market_cap_rank: 11, image: 'https://coin-images.coingecko.com/coins/images/12559/large/Avalanche_Circle_RedWhite_Trans.png' },
  { id: 'chainlink', symbol: 'link', name: 'Chainlink', market_cap_rank: 12, image: 'https://coin-images.coingecko.com/coins/images/877/large/Chainlink_Logo_500.png?1760023405' },
  { id: 'polkadot', symbol: 'dot', name: 'Polkadot', market_cap_rank: 13, image: 'https://coin-images.coingecko.com/coins/images/12171/large/polkadot.png' },
  { id: 'uniswap', symbol: 'uni', name: 'Uniswap', market_cap_rank: 14, image: 'https://coin-images.coingecko.com/coins/images/12504/large/uniswap-uni.png' },
  { id: 'arbitrum', symbol: 'arb', name: 'Arbitrum', market_cap_rank: 15, image: 'https://coin-images.coingecko.com/coins/images/16547/large/arbitrum.png' },
  { id: 'optimism', symbol: 'op', name: 'Optimism', market_cap_rank: 16, image: 'https://coin-images.coingecko.com/coins/images/25244/large/Optimism.png' },
];

export function TokenSearch() {
  const router = useRouter();
  const initResearch = useResearchStore((s) => s.initResearch);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CoinListItem[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [coinList, setCoinList] = useState<CoinListItem[]>(TOP_COINS);

  // Try to fetch full coin list from CoinGecko (client-side, no TEE for search)
  useEffect(() => {
    fetch(
      "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1"
    )
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCoinList(
            data.map((c: Record<string, unknown>) => ({
              id: c.id as string,
              symbol: c.symbol as string,
              name: c.name as string,
              image: c.image as string,
              current_price: c.current_price as number,
              market_cap: c.market_cap as number,
              price_change_percentage_24h: c.price_change_percentage_24h as number,
              market_cap_rank: c.market_cap_rank as number,
            }))
          );
        }
      })
      .catch(() => {
        // Use fallback TOP_COINS
      });
  }, []);

  useEffect(() => {
    if (query.length < 1) {
      setResults([]);
      setShowResults(false);
      return;
    }

    const lower = query.toLowerCase();
    const localMatches = coinList.filter(
      (c) =>
        c.name.toLowerCase().includes(lower) ||
        c.symbol.toLowerCase().includes(lower) ||
        c.id.toLowerCase().includes(lower)
    );

    setResults(localMatches.slice(0, 8));
    setShowResults(true);

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`https://api.coingecko.com/api/v3/search?query=${query}`);
        const data = await res.json();
        if (data && Array.isArray(data.coins)) {
          const remoteResults = data.coins.map((c: any) => ({
            id: c.id,
            symbol: c.symbol,
            name: c.name,
            market_cap_rank: c.market_cap_rank,
            image: c.thumb || c.large,
          }));

          setResults((prev) => {
            const merged = [...prev];
            for (const rc of remoteResults) {
              if (!merged.find((m) => m.id === rc.id)) {
                merged.push(rc);
              }
            }
            return merged.slice(0, 8);
          });
        }
      } catch (err) {
        console.error("Search API error", err);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query, coinList]);

  const handleSearch = (q: string) => {
    setQuery(q);
  };

  const handleSelect = (coin: CoinListItem) => {
    initResearch(coin.id, coin.name, coin.symbol, coin.image);
    setShowResults(false);
    setQuery("");
    router.push(`/research/${coin.id}`);
  };

  return (
    <section style={{ padding: "3rem 1.5rem" }}>
      <div style={{ maxWidth: "720px", margin: "0 auto" }}>
        <h2
          className="font-display"
          style={{
            fontSize: "1.5rem",
            color: "var(--gray-100)",
            marginBottom: "0.5rem",
            textAlign: "center",
          }}
        >
          Search & Research
        </h2>
        <p
          style={{
            fontSize: "0.875rem",
            color: "var(--gray-500)",
            textAlign: "center",
            marginBottom: "1.5rem",
          }}
        >
          Find a token to start your private research workspace
        </p>

        {/* Search bar */}
        <div style={{ position: "relative" }}>
          <div style={{ position: "relative" }}>
            <span
              style={{
                position: "absolute",
                left: "1rem",
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--gray-500)",
                fontSize: "1.125rem",
              }}
            >
              ◈
            </span>
            <input
              className="input"
              type="text"
              placeholder="Search by name, symbol, or ID..."
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
              onFocus={() => query.length > 0 && setShowResults(true)}
              onBlur={() => setTimeout(() => setShowResults(false), 200)}
              style={{
                paddingLeft: "2.75rem",
                fontSize: "1rem",
                padding: "1rem 1rem 1rem 2.75rem",
                borderColor: showResults
                  ? "var(--accent-green)"
                  : "var(--gray-700)",
              }}
            />
          </div>

          {/* Results dropdown */}
          {showResults && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 4px)",
                left: 0,
                right: 0,
                background: "var(--bg-elevated)",
                border: "1px solid var(--gray-700)",
                borderRadius: "12px",
                overflow: "hidden",
                zIndex: 40,
                boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
              }}
            >
              {results.map((coin) => (
                <button
                  key={coin.id}
                  onMouseDown={() => handleSelect(coin)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    padding: "0.75rem 1rem",
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                    transition: "background 0.15s",
                    textAlign: "left",
                    borderBottom: "1px solid rgba(55,65,81,0.3)",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "var(--bg-surface)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "transparent")
                  }
                >
                  {coin.image && (
                    <img
                      src={coin.image}
                      alt={coin.name}
                      style={{ width: "24px", height: "24px", borderRadius: "50%" }}
                    />
                  )}
                  {!coin.image && (
                    <span
                      style={{
                        width: "24px",
                        height: "24px",
                        borderRadius: "50%",
                        background: "var(--bg-surface)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "0.7rem",
                        color: "var(--gray-500)",
                      }}
                    >
                      ◈
                    </span>
                  )}
                  <div style={{ flex: 1 }}>
                    <span
                      style={{
                        color: "var(--gray-100)",
                        fontSize: "0.875rem",
                        fontWeight: 500,
                      }}
                    >
                      {coin.name}
                    </span>
                    <span
                      className="font-mono"
                      style={{
                        color: "var(--gray-500)",
                        fontSize: "0.75rem",
                        marginLeft: "0.5rem",
                        textTransform: "uppercase",
                      }}
                    >
                      {coin.symbol}
                    </span>
                  </div>
                  {coin.market_cap_rank && (
                    <span
                      className="font-mono"
                      style={{ color: "var(--gray-600)", fontSize: "0.7rem" }}
                    >
                      #{coin.market_cap_rank}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Quick access */}
        <div style={{ marginTop: "2rem" }}>
          <p className="data-label" style={{ marginBottom: "0.75rem" }}>
            Popular Tokens
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            {coinList.slice(0, 12).map((coin) => (
              <button
                key={coin.id}
                onClick={() => handleSelect(coin)}
                className="btn btn-ghost"
                style={{
                  padding: "0.375rem 0.75rem",
                  fontSize: "0.8rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.375rem",
                }}
              >
                {coin.image && (
                  <img
                    src={coin.image}
                    alt=""
                    style={{ width: "16px", height: "16px", borderRadius: "50%" }}
                  />
                )}
                <span style={{ textTransform: "uppercase" }}>
                  {coin.symbol}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
