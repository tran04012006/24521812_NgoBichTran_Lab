import React, {
  StrictMode
} from "react";

import {
  createRoot
} from "react-dom/client";

import {
  tools,
  useWebMCP
} from "../src/webmcp";

// ========================================
// 1. Intentionally duplicate one tool
// ========================================

const list = [
  ...tools,

  tools[0]
];

// ========================================
// 2. Lifecycle testing component
// ========================================

function Probe() {
  return (
    <footer>
      {useWebMCP(list)}
    </footer>
  );
}

// ========================================
// 3. Create testing React root
// ========================================

const root = createRoot(
  document.getElementById("root")
);

// ========================================
// 4. Allow Playwright to unmount
// ========================================

window.stopProbe = () => {
  root.unmount();
};

// ========================================
// 5. Test under React StrictMode
// ========================================

root.render(
  <StrictMode>
    <Probe />
  </StrictMode>
);
