import React from "react";
import "./styles.css";

// In dev, Vite proxies this path to https://api.frankfurter.app (see vite.config.js) so the browser avoids CORS.
const FRANKFURTER_URL = "/api/frankfurter";

function App() {
  const [amount, setAmount] = React.useState(1);
  const [fromCurrency, setFromCurrency] = React.useState("EUR");
  const [toCurrency, setToCurrency] = React.useState("USD");
  const [converted, setConverted] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState(null);

  /**
   * Effect to convert the currency
   *
   * 1. If the fromCurrency is the same as the toCurrency, set the converted to the amount
   * 2. If the fromCurrency is not the same as the toCurrency, fetch the rate from the API
   *    error state – Holds a short message on failure (or null when ok).
   *
   *    try / catch / finally – try holds fetch, response.ok, res.json(), and reading rates[toCurrency];
   *    catch sets error and console.errors for the console;
   *    finally always runs setIsLoading(false) so the UI does not stay stuck loading after a failure.
   *
   *    if (!res.ok) – fetch only rejects on network failures, not HTTP 404/500,
   *    so checking res.ok (or res.status) catches those explicitly.
   *
   *    Guarding data.rates?.[toCurrency] – Avoids crashing if the JSON shape is unexpected.
   *
   *    Output <p> – For different currencies it shows error if present, otherwise converted and toCurrency;
   *    same pair still shows amount and toCurrency.
   *
   * 3. Set the converted to the rate
   * 4. Set the error to null
   * 5. Set the isLoading to false
   */

  React.useEffect(() => {
    if (fromCurrency === toCurrency) return;

    const convert = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `${FRANKFURTER_URL}/latest?amount=${amount}&from=${fromCurrency}&to=${toCurrency}`,
        );
        if (!res.ok) {
          throw new Error(`Request failed (${res.status})`);
        }
        const data = await res.json();
        const rate = data.rates?.[toCurrency];
        if (rate == null) {
          throw new Error("Could not read rate for this currency");
        }
        setConverted(rate);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Something went wrong";
        setError(message);
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    convert();
  }, [fromCurrency, toCurrency, amount]);

  return (
    <div>
      <input
        type="text"
        value={amount}
        onChange={(e) => setAmount(Number(e.target.value))}
        disabled={isLoading}
      />
      <select
        value={fromCurrency}
        onChange={(e) => setFromCurrency(e.target.value)}
        disabled={isLoading}
      >
        <option value="USD">USD</option>
        <option value="EUR">EUR</option>
        <option value="CAD">CAD</option>
        <option value="INR">INR</option>
      </select>
      <select
        value={toCurrency}
        onChange={(e) => setToCurrency(e.target.value)}
        disabled={isLoading}
      >
        <option value="USD">USD</option>
        <option value="EUR">EUR</option>
        <option value="CAD">CAD</option>
        <option value="INR">INR</option>
      </select>
      <p>
        {/* Same pair: skip API call in the effect and show amount; otherwise show fetched rate or error */}
        {fromCurrency === toCurrency
          ? `${amount} ${toCurrency}`
          : error
            ? error
            : `${converted} ${toCurrency}`}
      </p>
    </div>
  );
}

export default App;
