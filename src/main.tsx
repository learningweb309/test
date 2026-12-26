import { createRoot } from "react-dom/client";
import "./legacy/legacy.css";
import "./lg/enhance.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(<App />);
