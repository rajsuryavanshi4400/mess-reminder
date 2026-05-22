import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

const clerkKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!clerkKey) {
  const root = document.getElementById("root")!;
  root.innerHTML = `
    <div style="
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f8fafc;
      font-family: Inter, -apple-system, sans-serif;
      padding: 2rem;
    ">
      <div style="
        background: white;
        border: 1px solid #fee2e2;
        border-radius: 1rem;
        padding: 2rem;
        max-width: 480px;
        width: 100%;
        box-shadow: 0 4px 24px rgba(0,0,0,0.07);
      ">
        <div style="display:flex;align-items:center;gap:0.75rem;margin-bottom:1rem;">
          <span style="font-size:1.5rem">⚠️</span>
          <h2 style="margin:0;color:#dc2626;font-size:1.1rem;font-weight:700;">Missing Environment Variables</h2>
        </div>
        <p style="margin:0 0 1rem;color:#374151;font-size:0.9rem;line-height:1.6;">
          <code style="background:#f1f5f9;padding:2px 6px;border-radius:4px;font-size:0.85rem;">VITE_CLERK_PUBLISHABLE_KEY</code>
          is not set. The app cannot start without it.
        </p>
        <p style="margin:0 0 0.75rem;color:#6b7280;font-size:0.85rem;font-weight:600;">Steps to fix:</p>
        <ol style="margin:0;padding-left:1.25rem;color:#374151;font-size:0.85rem;line-height:2;">
          <li>Copy <code style="background:#f1f5f9;padding:2px 6px;border-radius:4px;">.env.example</code> to <code style="background:#f1f5f9;padding:2px 6px;border-radius:4px;">.env</code></li>
          <li>Fill in your <strong>Clerk publishable key</strong> from <a href="https://clerk.com" style="color:#16a34a;">clerk.com</a> → API Keys</li>
          <li>Restart the dev server</li>
        </ol>
        <p style="margin:1rem 0 0;color:#9ca3af;font-size:0.8rem;">
          See <code style="background:#f1f5f9;padding:2px 6px;border-radius:4px;">README.md</code> for full setup instructions.
        </p>
      </div>
    </div>
  `;
} else {
  createRoot(document.getElementById("root")!).render(<App />);
}
