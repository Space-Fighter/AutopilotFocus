import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Overlay } from "./Overlay";
import "./style.css";

const render = () => createRoot(document.getElementById("root")!).render(<StrictMode><Overlay /></StrictMode>);

// A frame can start before the browser gave it a size, and the farm is laid out for that size.
if (innerWidth && innerHeight) render();
else addEventListener("resize", render, { once: true });
