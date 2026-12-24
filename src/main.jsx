import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./model-viewer.js";
import "./styles.css";
import "./storefront.css";

createRoot(document.getElementById("root")).render(<App />);
