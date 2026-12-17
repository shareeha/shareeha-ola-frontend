import { channel } from "node:diagnostics_channel";

// Count requests without reading URLs, headers, bodies or user identifiers.
export function startMemoryDiagnostics() {
  let started = 0;
  const mib = (bytes: number) => Math.round((bytes / 1024 / 1024) * 10) / 10;

  function report(phase: string) {
    const { rss, heapUsed, heapTotal, external } = process.memoryUsage();
    console.info("[next-memory]", JSON.stringify({
      phase, uptimeSeconds: Math.round(process.uptime()),
      rssMiB: mib(rss), heapUsedMiB: mib(heapUsed), heapTotalMiB: mib(heapTotal),
      externalMiB: mib(external), peakRssMiB: mib(process.resourceUsage().maxRSS * 1024),
      requestsStarted: started,
    }));
  }

  report("startup");
  channel("http.server.request.start").subscribe(() => { started++; });
  const finish = channel("http.server.response.finish");
  function onFirstResponse() {
    finish.unsubscribe(onFirstResponse);
    report("first-response");
  }
  finish.subscribe(onFirstResponse);

  setInterval(() => {
    report(started ? "traffic" : "no-new-requests");
    started = 0;
  }, 120_000).unref();
}
