import * as SecureStore from "expo-secure-store";

const BASE = process.env.EXPO_PUBLIC_API_URL;
let onExpired = () => {};
export const setOnExpired = (fn) => {
  onExpired = fn;
};

export async function api(path, { method = "GET", body } = {}) {
  const token = await SecureStore.getItemAsync("token");
  let res;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    res = await fetch(`${BASE}/api${path}`, {
      method,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw { message: "Cannot reach the server. Check the address and Wi-Fi." };
  } finally {
    clearTimeout(timer);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && token) {
      await SecureStore.deleteItemAsync("token");
      onExpired();
    }
    // Laravel sends validation problems as { errors: { field: [messages] } }
    const details = Object.values(data?.errors ?? {})
      .flat()
      .join("\n");
    throw {
      status: res.status,
      message: details || data?.message || "Request failed.",
    };
  }
  return data;
}
