import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import { registerSW } from "virtual:pwa-register";

// Register service worker — shows update prompt when new version is available
registerSW({
  onNeedRefresh() {
    if (confirm("A new version of the USIU Portal is available. Update now?")) {
      window.location.reload();
    }
  },
  onOfflineReady() {
    console.log("USIU Portal is ready for offline use.");
  },
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);