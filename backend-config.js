const BACKEND_CONFIG = {
  SERVER_URL: "http://127.0.0.1:8000",
  ENDPOINT: "/api/fcm-token",
  METHOD: "POST",
  HEADERS: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  TIMEOUT: 10000,

  PROJECT: "metapos",
};
const getBackendURL = () => {
  return BACKEND_CONFIG.SERVER_URL + BACKEND_CONFIG.ENDPOINT;
};

window.BACKEND_CONFIG = BACKEND_CONFIG;
window.getBackendURL = getBackendURL;
