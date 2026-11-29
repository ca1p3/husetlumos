
- FPP API (fpp.rodbettan.org) sends no CORS headers: always call it via the `fpp-proxy` edge function (`src/lib/fpp.ts`), never fetch directly from the browser.
- Schedule "PÅGÅR" badge comes from fppd/status current playlist, since FPP schedule end times (e.g. 24:00) overlap.
