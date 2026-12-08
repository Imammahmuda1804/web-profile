"use client";

import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";

function subscribe(callback) {
  const preference = window.matchMedia(query);
  preference.addEventListener("change", callback);
  return () => preference.removeEventListener("change", callback);
}

const getPreference = () => window.matchMedia(query).matches;
const getServerPreference = () => true;

export default function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribe, getPreference, getServerPreference);
}
