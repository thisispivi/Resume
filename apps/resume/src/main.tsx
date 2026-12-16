import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./i18n";
import App from "./App.tsx";

const root = document.getElementById("root")!;

// GitHub Pages cannot send frame-ancestors, so a framed copy only offers to open the real page.
if (window.self === window.top) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
} else {
  const link = document.createElement("a");
  link.href = link.textContent = window.location.href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  root.append(link);
}
