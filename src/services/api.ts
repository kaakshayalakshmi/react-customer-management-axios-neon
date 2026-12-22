import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:3001",
  timeout: 15000,
});

// Only requests that send a customer need the JSON content type.
api.interceptors.request.use((config) => {
  config.headers.set("Accept", "application/json");
  if (config.method === "post" || config.method === "put") {
    config.headers.set("Content-Type", "application/json");
  }
  return config;
});

function getErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) return "Unexpected request error.";
  if (error.code === "ECONNABORTED") return "Request timed out. Please retry.";
  if (!error.response)
    return "Cannot reach the API. Check that the server is running.";

  switch (error.response.status) {
    case 400:
      return "Check the customer details and try again.";
    case 404:
      return "Customer not found.";
    case 409:
      return "PAN already exists.";
    default:
      return "Request failed (" + error.response.status + "). Please retry.";
  }
}

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(new Error(getErrorMessage(error))),
);

export default api;
