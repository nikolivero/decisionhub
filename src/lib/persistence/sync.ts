export function getSyncStatus() {
  return {
    backendReady: false,
    realtimeReady: false,
    lastAttempt: null as string | null
  };
}
