/**
 * Entry point. The original "لُغتي" application is kept as-is (all content and features),
 * with targeted patches in src/original/bundle.js. It mounts itself on #root.
 */
import originalCss from "./original/style.css?raw";
import additionsCss from "./original/additions.css?raw";
import "./original/helpers.js";
import "./original/extras.jsx";
import "./original/bundle.js";

const style = document.createElement("style");
style.textContent = originalCss + "\n" + additionsCss;
document.head.appendChild(style);
