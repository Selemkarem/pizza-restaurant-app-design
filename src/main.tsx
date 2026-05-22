import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { ErrorBoundary } from "./components/ErrorBoundary";

console.log("[Al Wesam App] 🍕 Starting application...");

window.addEventListener("error", (event) => {
  console.error("[Global Error]", event.error?.message || event.message);
});
window.addEventListener("unhandledrejection", (event) => {
  console.error("[Unhandled Promise Rejection]", event.reason);
});

try {
  const rootEl = document.getElementById("root");
  if (!rootEl) {
    throw new Error("Root element #root not found in HTML!");
  }

  document.title = "مطعم الوسام | إدارة الحاج عزت — تأسس ٢٠١٢";

  createRoot(rootEl).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>
  );

  console.log("[Al Wesam App] ✅ App mounted successfully");
} catch (err) {
  console.error("[Al Wesam App] ❌ Failed to mount:", err);
  const rootEl = document.getElementById("root");
  if (rootEl) {
    rootEl.innerHTML = `
      <div style="
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: system-ui;
        padding: 20px;
        background: linear-gradient(135deg, #fef3c7, #fde68a);
      ">
        <div style="
          background: white;
          padding: 30px;
          border-radius: 24px;
          max-width: 400px;
          text-align: center;
          box-shadow: 0 20px 50px rgba(0,0,0,0.15);
        " dir="rtl">
          <div style="font-size: 60px;">🍕</div>
          <h1 style="color: #7A1F2B; margin: 10px 0;">مطعم الوسام</h1>
          <p style="color: #555; margin-bottom: 20px;">
            عذراً، حصلت مشكلة أثناء تحميل التطبيق. يرجى إعادة تحميل الصفحة.
          </p>
          <button
            onclick="window.location.reload()"
            style="
              background: linear-gradient(135deg, #7A1F2B, #5c1620);
              color: white;
              border: none;
              padding: 14px 30px;
              border-radius: 12px;
              font-size: 14px;
              font-weight: bold;
              cursor: pointer;
              width: 100%;
            "
          >🔄 إعادة تحميل</button>
        </div>
      </div>
    `;
  }
}
