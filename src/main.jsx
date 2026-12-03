// import React from "react";
// import ReactDOM from "react-dom/client";
// import App from "./App.jsx";
// import { LoanProvider } from "./context/LoanContext.jsx";
// import "./index.css";

// ReactDOM.createRoot(document.getElementById("root")).render(
//   <React.StrictMode>
//     <LoanProvider>
//       <App />
//     </LoanProvider>
//   </React.StrictMode>
// );

import React from "react";
import ReactDOM from "react-dom/client";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import App from "./App.jsx";
import { LoanProvider } from "./context/LoanContext.jsx";
import "./index.css";

const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ConvexProvider client={convex}>
      <LoanProvider>
        <App />
      </LoanProvider>
    </ConvexProvider>
  </React.StrictMode>
);