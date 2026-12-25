const localBackendUrl = "http://localhost:5000";
const productionBackendUrl = "https://complete-auth-rj5k.onrender.com";
const configuredBackendUrl = import.meta.env.VITE_BACKEND_URL?.trim().replace(
  /\/+$/,
  ""
);

const isLocalBackendUrl = (url: string) => {
  try {
    return ["localhost", "127.0.0.1", "[::1]"].includes(
      new URL(url).hostname
    );
  } catch {
    return false;
  }
};

export const backendUrl = import.meta.env.PROD
  ? configuredBackendUrl && !isLocalBackendUrl(configuredBackendUrl)
    ? configuredBackendUrl
    : productionBackendUrl
  : configuredBackendUrl || localBackendUrl;
