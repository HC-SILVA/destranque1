import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

// Renderiza o App dentro da div #root do index.html
ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
