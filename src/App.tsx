import { useEffect, useRef } from "react";
import { installCursors } from "./lg/cursors";
import { mount } from "./legacy/app.js";

export default function App() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    installCursors();
    // The original application renders itself into this element (mounted once).
    mount(host.current!);
  }, []);
  return <div id="lg-app" ref={host} />;
}
