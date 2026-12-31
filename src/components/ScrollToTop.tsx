import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const scrollPositions = new Map<string, number>();

function scrollToHash(hash: string) {
  const id = decodeURIComponent(hash.replace(/^#/, ""));
  if (!id) return false;
  const target = document.getElementById(id);
  if (!target) return false;
  target.scrollIntoView({ behavior: "instant", block: "start" });
  return true;
}

/** Scroll new pages to the top, restore back/forward positions, and honor hash anchors. */
export function ScrollToTop() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const previousKey = useRef(location.key);

  useEffect(() => {
    const onScroll = () => {
      scrollPositions.set(location.key, window.scrollY);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      scrollPositions.set(location.key, window.scrollY);
      window.removeEventListener("scroll", onScroll);
    };
  }, [location.key]);

  useLayoutEffect(() => {
    if (location.hash && scrollToHash(location.hash)) {
      previousKey.current = location.key;
      return;
    }

    if (navigationType === "POP") {
      const saved = scrollPositions.get(location.key);
      window.scrollTo({ top: saved ?? 0, left: 0, behavior: "instant" });
      previousKey.current = location.key;
      return;
    }

    const toTop = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    toTop();
    const frame = window.requestAnimationFrame(toTop);
    const timer = window.setTimeout(toTop, 50);
    previousKey.current = location.key;
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [location.hash, location.key, location.pathname, navigationType]);

  return null;
}
