// Opt in at runtime on the Node server only.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" &&
      process.env.NODE_ENV === "production" &&
      process.env.NEXT_MEMORY_DIAGNOSTICS === "1") {
    const { startMemoryDiagnostics } = await import("./memory-diagnostics");
    startMemoryDiagnostics();
  }
}
