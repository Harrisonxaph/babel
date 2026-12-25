import { useEffect, useState } from "react";

const offlineRegistration =
  import.meta.env.PROD && "serviceWorker" in navigator
    ? navigator.serviceWorker
        .register(import.meta.env.BASE_URL + "sw.js", {
          updateViaCache: "none",
        })
        .catch(() => null)
    : Promise.resolve(null);

function describe(registration: ServiceWorkerRegistration) {
  if (registration.waiting)
    return "An update is ready. Save your work, close all Babel tabs and windows, then reopen Babel.";
  if (registration.installing) return "Preparing offline files…";
  if (registration.active) return "Core lessons are available offline.";
  return "The offline copy is unavailable. Reconnect and check for updates.";
}

export function OfflineSettings() {
  const [registration, setRegistration] =
    useState<ServiceWorkerRegistration | null>(null);
  const [status, setStatus] = useState("Checking the offline copy…");
  const [checking, setChecking] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    let mounted = true;
    let cleanup = () => {};
    void offlineRegistration.then((result) => {
      if (!mounted) return;
      if (!result) {
        setStatus(
          "Offline access requires the production build on HTTPS or localhost.",
        );
        return;
      }
      setRegistration(result);
      let installing: ServiceWorker | null = null;
      const refresh = () => {
        if (mounted) setStatus(describe(result));
      };
      const watch = () => {
        installing?.removeEventListener("statechange", refresh);
        installing = result.installing;
        installing?.addEventListener("statechange", refresh);
        refresh();
      };
      result.addEventListener("updatefound", watch);
      navigator.serviceWorker.addEventListener("controllerchange", refresh);
      watch();
      cleanup = () => {
        installing?.removeEventListener("statechange", refresh);
        result.removeEventListener("updatefound", watch);
        navigator.serviceWorker.removeEventListener(
          "controllerchange",
          refresh,
        );
      };
    });
    return () => {
      mounted = false;
      cleanup();
    };
  }, []);

  async function check() {
    if (!registration) return;
    setChecking(true);
    setNotice("");
    try {
      await registration.update();
      setStatus(describe(registration));
      setNotice("Update check finished.");
    } catch {
      setNotice(
        "Could not check for updates. Connect to the internet and try again.",
      );
    } finally {
      setChecking(false);
    }
  }

  return (
    <section aria-labelledby="offline-heading">
      <h2 id="offline-heading">Offline app</h2>
      <p role="status">{status}</p>
      {registration && (
        <button onClick={() => void check()} disabled={checking}>
          Check for updates
        </button>
      )}
      {notice && <p role="status">{notice}</p>}
      <p>
        Visit once online to install the core lessons. You can save or remove
        the optional Python runtime in Challenges.
      </p>
    </section>
  );
}
