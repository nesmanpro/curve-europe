"use client";
import { useSyncExternalStore } from "react";
const active = () => Date.now() < Date.parse("2027-01-04T00:00:00+01:00");
/** Christmas trading notice. Stops showing when Casa Curve reopens. */
export function HolidayNotice() {
  const on = useSyncExternalStore(() => () => {}, active, () => false);
  return on ? <p className="notice">Online orders purchased after the 21st December will be shipped from January 4th onwards. Casa Curve will be closed from December 24th and will reopen January 4th, 2027. Happy Holidays!</p> : null;
}
