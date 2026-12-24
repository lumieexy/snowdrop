// The room tabs on the toolkit page (index.html) and the footer feedback button.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createPortal } from "react-dom";
import { HomeRoom } from "./App";
import { FeedbackButton } from "./Feedback";
import "./home-room.css";

const el = document.getElementById("room-root");
const fb = document.getElementById("feedback-root");
if (el) {
  createRoot(el).render(
    <StrictMode>
        <HomeRoom />
        {fb ? createPortal(<FeedbackButton />, fb) : null}
    </StrictMode>,
  );
}
