import React from "react";
import ReactDOM from "react-dom";
import "rawline-webfont/400.css";
import "rawline-webfont/500.css";
import "rawline-webfont/600.css";
import "rawline-webfont/700.css";
import "./index.css";
import App from "./App";
import { BrowserRouter } from "react-router-dom";
import { applyDocumentBranding } from "./config/branding";

applyDocumentBranding();

ReactDOM.render(
  <BrowserRouter>
    <React.StrictMode>
      <App />
    </React.StrictMode>
  </BrowserRouter>,
  document.getElementById("root")
);
