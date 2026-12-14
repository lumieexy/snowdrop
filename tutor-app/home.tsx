// The room tabs on the toolkit page (index.html) and the footer feedback button.
// One ConvexAuthProvider for both: two providers would each refresh the same sign-in and sign each other out.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createPortal } from "react-dom";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { ConvexReactClient } from "convex/react";
import { api } from "../convex/_generated/api";
import { HomeRoom } from "./App";
import { FeedbackButton } from "./Feedback";
import "./home-room.css";

const convex = new ConvexReactClient((import.meta.env.VITE_CONVEX_URL as string | undefined) ?? "https://diligent-mouse-856.ap-southeast-2.convex.cloud");
const el = document.getElementById("room-root");
const fb = document.getElementById("feedback-root");
if (el) {
  createRoot(el).render(
    <StrictMode>
      <ConvexAuthProvider client={convex} api={{ refreshSession: api.auth.refreshSession, signOut: api.auth.signOut, isAuthenticated: api.auth.isAuthenticated }}>
        <HomeRoom />
        {fb ? createPortal(<FeedbackButton />, fb) : null}
      </ConvexAuthProvider>
    </StrictMode>,
  );
}
