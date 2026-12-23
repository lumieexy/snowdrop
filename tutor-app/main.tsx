import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { ConvexReactClient } from "convex/react";
import { api } from "../convex/_generated/api";
import { App } from "./App";
import "./room.css";

// The deployment URL is public (not a secret); the env variable is used when set.
const convex = new ConvexReactClient((import.meta.env.VITE_CONVEX_URL as string | undefined) ?? "https://diligent-mouse-856.ap-southeast-2.convex.cloud");

// Light or dark, the choice of anyone using the room. Remembered on this device, the same key as the public site.
const themeKey = "snow-theme";
try { const saved = localStorage.getItem(themeKey); if (saved) document.documentElement.dataset.theme = saved; } catch { /* private browsing: no memory */ }
const themeNow = () => document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
const themeBtn = document.createElement("button");
themeBtn.type = "button";
themeBtn.style.cssText = "position:fixed;top:10px;right:10px;z-index:100;font:600 13px system-ui,sans-serif;padding:6px 12px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer";
const paintTheme = () => { themeBtn.textContent = themeNow() === "dark" ? "Light mode" : "Dark mode"; };
themeBtn.onclick = () => { const next = themeNow() === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = next; try { localStorage.setItem(themeKey, next); } catch { /* ignore */ } paintTheme(); };
// Not on the shared copy (#share/...): the button would sit on the slides.
if (!location.hash.startsWith("#share/")) { paintTheme(); document.body.appendChild(themeBtn); }
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ConvexAuthProvider
      client={convex}
      api={{
        refreshSession: api.auth.refreshSession,
        signOut: api.auth.signOut,
        isAuthenticated: api.auth.isAuthenticated,
      }}
    >
      <App />
    </ConvexAuthProvider>
  </StrictMode>,
);
