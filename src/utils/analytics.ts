/**
 * Lightweight, crash-safe Google Analytics 4 (G-5CTWPSYTD6) event helper.
 * - Uses the site's existing gtag.js snippet loaded in index.html.
 * - Never throws if ad blockers block gtag.js.
 * - Supports hash-route SPA page_view tracking and ?src= / ?card= attribution.
 */

export const GA_MEASUREMENT_ID = "G-5CTWPSYTD6";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export type AnalyticsEventName =
  | "field_report_view"
  | "field_report_copy_link"
  | "field_report_card_share"
  | "field_report_native_share"
  | "field_report_print_pdf"
  | "field_report_evidence_click"
  | "field_report_contact_click"
  | "second_test_drive_select"
  | "second_test_drive_reveal";

export function trackPageView(path: string, title: string) {
  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", "page_view", {
        page_path: path,
        page_title: title,
        page_location: window.location.href,
      });
    }
  } catch {
    // ignore analytics errors (e.g. ad blockers)
  }
}

export function trackEvent(
  eventName: AnalyticsEventName,
  params: Record<string, string | number | boolean | undefined> = {}
) {
  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, {
        ...params,
        page_location: window.location.href,
      });
    }
  } catch {
    // ignore analytics errors (e.g. ad blockers)
  }
}

/** Parse query params tucked inside hash routes like `#/field-report?src=honda&card=keep-sightlines` */
export function getHashQueryParams(): URLSearchParams {
  const hash = window.location.hash || "";
  const qIdx = hash.indexOf("?");
  if (qIdx === -1) return new URLSearchParams();
  return new URLSearchParams(hash.slice(qIdx + 1));
}

export function buildFieldReportShareUrl(options?: { src?: string; card?: string }): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  const params = new URLSearchParams();
  params.set("src", options?.src ?? "share");
  if (options?.card) params.set("card", options.card);
  return `${base}#/field-report?${params.toString()}`;
}
