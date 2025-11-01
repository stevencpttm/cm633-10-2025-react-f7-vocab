// React
import React from "react";
import ReactDOM from "react-dom/client";

// Framework 7
import Framework7 from "framework7/lite-bundle";
import Framework7React from "framework7-react";
import "framework7/css/bundle";

import App from "./App";

// Activate
Framework7.use(Framework7React);

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
