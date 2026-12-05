export const resolveApiBaseUrl = ({ configuredUrl, isDevelopment }) => {
  const trimmedUrl = typeof configuredUrl === "string" ? configuredUrl.trim() : "";
  if (trimmedUrl) return trimmedUrl.replace(/\/+$/, "");
  if (isDevelopment) return "http://localhost:4000/api";
  return "";
};
