import React from "react";
import ReactDOM from "react-dom/client";
import { MotionConfig } from "motion/react";
import { Toaster } from "sonner";
import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <App />
      <Toaster theme="light" position="top-center" toastOptions={{ className: "!rounded-2xl !border-navy/15 !bg-paper/95 !backdrop-blur-xl !text-cream" }} />
    </MotionConfig>
  </React.StrictMode>
);
