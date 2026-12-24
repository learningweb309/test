// @ts-expect-error legacy JS module (no types)
import LegacyApp from "./legacy/app.js";

export default function App() {
  return <LegacyApp />;
}
