import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/App";
import "./styles/base.css";
import "./styles/home.css";
import "./styles/panels.css";
import "./styles/menu.css";
import "./styles/gacha.css";
import "./styles/content.css";
import "./styles/responsive.css";
import "./styles/sekai.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
