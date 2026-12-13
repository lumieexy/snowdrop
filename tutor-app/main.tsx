import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { ConvexReactClient } from "convex/react";
import { api } from "../convex/_generated/api";
import { App } from "./App";
import "./room.css";

// The deployment URL is public (not a secret); the env variable is used when set.
const convex = new ConvexReactClient((import.meta.env.VITE_CONVEX_URL as string | undefined) ?? "https://wandering-blackbird-587.ap-southeast-2.convex.cloud");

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
