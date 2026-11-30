
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./components/App.jsx";

// Global styling
import "./index.css";

// Reels component styling
import "./components/index.css";

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <App />
    </StrictMode>
);
