import { useEffect, useState } from "react";

/** Tiny hash router: "#/words?q=hello" → { path: "words", params } */
export interface Route { path: string; params: URLSearchParams }
const parse = (): Route => {
  const raw = (location.hash || "#/").replace(/^#\/?/, "");
  const [path, qs] = raw.split("?");
  return { path: path || "home", params: new URLSearchParams(qs || "") };
};

export function useRoute(): Route {
  const [r, setR] = useState<Route>(parse);
  useEffect(() => {
    const on = () => setR(parse());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return r;
}

export const href = (path: string, params?: Record<string, string>) => {
  const qs = params ? "?" + new URLSearchParams(params).toString() : "";
  return `#/${path}${qs}`;
};
export const go = (path: string, params?: Record<string, string>) => {
  location.hash = href(path, params).slice(1);
  window.scrollTo({ top: 0, behavior: "smooth" });
};
