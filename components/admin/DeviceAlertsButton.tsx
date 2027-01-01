"use client";

import { useEffect, useState } from "react";

type State = "unsupported" | "default" | "granted" | "denied";

// Lets her turn on pop-up alerts in this browser while the admin is open.
// Email and WhatsApp alerts work even when the admin is closed.
export default function DeviceAlertsButton() {
  const [state, setState] = useState<State>("unsupported");

  useEffect(() => {
    if (typeof Notification !== "undefined") setState(Notification.permission as State);
  }, []);

  if (state === "unsupported") return null;

  if (state === "granted") {
    return <span className="text-sm text-green-700">Alerts are on in this browser</span>;
  }

  if (state === "denied") {
    return (
      <span className="text-sm text-neutral-500">Alerts are blocked in this browser. Allow them in its site settings.</span>
    );
  }

  return (
    <button
      type="button"
      onClick={async () => setState((await Notification.requestPermission()) as State)}
      className="inline-flex min-h-10 items-center rounded-full border border-plum/30 px-4 text-sm text-plum hover:border-plum"
    >
      Turn on alerts in this browser
    </button>
  );
}