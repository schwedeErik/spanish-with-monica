"use client";

import { useEffect, useRef, useState } from "react";
import Cal, { getCalApi } from "@calcom/embed-react";

const CAL_LINK = "monica-ramirez-l3dppw/spanish-lessons";
const CAL_EMBED_JS = "https://app.cal.com/embed/embed.js";
const CAL_NAMESPACE = "spanish-lessons";

export function Booking() {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  // Load the calendar only when the visitor gets close to it.
  useEffect(() => {
    if (!box.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "1200px" },
    );
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!near) return;
    void (async () => {
      const cal = await getCalApi({ namespace: CAL_NAMESPACE, embedJsUrl: CAL_EMBED_JS });
      cal("ui", { hideEventTypeDetails: true, layout: "month_view", theme: "light", colorScheme: "light" });
    })();
  }, [near]);

  return (
    <div className="calendar" ref={box}>
      {near && (
        <Cal
          namespace={CAL_NAMESPACE}
          embedJsUrl={CAL_EMBED_JS}
          calLink={CAL_LINK}
          style={{ width: "100%", overflow: "visible" }}
          config={{
            layout: "month_view",
            theme: "light",
            "ui.color-scheme": "light",
            // Opens times in a sheet on small screens instead of a nested scrollbar
            useSlotsViewOnSmallScreen: "true",
          }}
        />
      )}
    </div>
  );
}
