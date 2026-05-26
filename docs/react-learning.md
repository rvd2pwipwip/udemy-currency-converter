# React learning notes (currency converter)

## CORS and a Vite dev proxy

When JavaScript in the browser calls another domain (different origin than your page), the browser checks **CORS** headers on the response. If the API does not allow your origin, the browser hides the response from your script.

During **`npm run dev`**, **Vite** can **proxy**: your `fetch` uses a URL on the same origin (for example `/api/frankfurter/...`), Vite forwards that request server-to-server to the real API, and returns the response to the browser. The browser never does a cross-origin read, so it does not need `Access-Control-Allow-Origin` from Frankfurter for that hop.

Note: This proxy applies to the dev server only. For a deployed static site you would host a small backend, use platform proxy rules, or rely on APIs that send proper CORS headers.

## Linter: avoid synchronous `setState` in `useEffect` for derived cases

React's ESLint rules flag calling `setState` **directly in the effect body** on its **first synchronous run**, because it can trigger an immediate extra render cascade.

When the outcome is purely "same currency equals no conversion needed", prefer **computing what to display in render** (for example `from === to ? amount : converted`) and **early-return from the effect** so you never fetch in that branch, instead of `setConverted(amount)` inside the effect.

## Basic `fetch` error handling in an effect

Wrap the async work in **`try` / `catch` / `finally`**: check **`response.ok`** (or `status`) after `fetch` because failed HTTP responses still resolve the promise. Use **`finally`** for **`setIsLoading(false)`** so loading turns off on both success and failure. Keep a small **`error` state** (string or `null`) to drive a simple message in the UI. Optionally clear `error` when starting a new request so old errors do not linger.