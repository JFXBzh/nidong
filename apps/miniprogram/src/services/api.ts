const API_BASE_URL = process.env.TARO_APP_API_BASE_URL ?? "http://localhost:3000";

export async function apiGet<T>(path: string): Promise<T> {
  const { default: Taro } = await import("@tarojs/taro");
  const response = await Taro.request<T>({
    url: `${API_BASE_URL}${path}`,
    method: "GET",
  });
  return response.data;
}

export async function apiPost<T>(path: string, data: Record<string, unknown>): Promise<T> {
  const { default: Taro } = await import("@tarojs/taro");
  const response = await Taro.request<T>({
    url: `${API_BASE_URL}${path}`,
    method: "POST",
    data,
  });
  return response.data;
}
