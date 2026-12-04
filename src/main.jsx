

// import React from "react";
// import ReactDOM from "react-dom/client";
// import { ConvexProvider, ConvexReactClient } from "convex/react";
// import App from "./App.jsx";
// import { LoanProvider } from "./context/LoanContext.jsx";
// import "./index.css";

// const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL);

// ReactDOM.createRoot(document.getElementById("root")).render(
//   <React.StrictMode>
//     <ConvexProvider client={convex}>
//       <LoanProvider>
//         <App />
//       </LoanProvider>
//     </ConvexProvider>
//   </React.StrictMode>
// );


import React from "react";
import ReactDOM from "react-dom/client";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { ConvexReactClient } from "convex/react";
import { api } from "../convex/_generated/api";
import App from "./App.jsx";
import { LoanProvider } from "./context/LoanContext.jsx";
import "./index.css";

const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ConvexAuthProvider
      client={convex}
      api={{
        refreshSession: api.auth.refreshSession,
        signOut: api.auth.signOut,
        isAuthenticated: api.auth.isAuthenticated,
      }}
    >
      <LoanProvider>
        <App />
      </LoanProvider>
    </ConvexAuthProvider>
  </React.StrictMode>
);