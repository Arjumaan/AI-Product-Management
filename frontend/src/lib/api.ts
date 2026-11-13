const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  const url = `${API_BASE}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  const res = await fetch(url, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let errorDetail = "API Request failed";
    try {
      const err = await res.json();
      errorDetail = err.detail || JSON.stringify(err);
    } catch {
      errorDetail = await res.text();
    }
    throw new Error(errorDetail);
  }

  if (res.status === 204) {
    return {} as T;
  }

  return res.json();
}

// Auth Endpoints
export const authApi = {
  signup: (data: any) => fetchApi<any>("/auth/signup", { method: "POST", body: JSON.stringify(data) }),
  login: (data: any) => fetchApi<any>("/auth/login", { method: "POST", body: JSON.stringify(data) }),
  verifyEmail: (token: string) => fetchApi<any>("/auth/verify-email", { method: "POST", body: JSON.stringify({ token }) }),
  getMe: () => fetchApi<any>("/auth/me"),
  switchRole: (role: string) => fetchApi<any>("/auth/switch-role", { method: "POST", body: JSON.stringify({ role }) }),
  listUsers: () => fetchApi<any[]>("/auth/users"),
};

// Products Endpoints
export const productsApi = {
  list: () => fetchApi<any[]>("/products"),
  get: (id: string) => fetchApi<any>(`/products/${id}`),
  create: (data: any) => fetchApi<any>("/products", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: any) => fetchApi<any>(`/products/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: string) => fetchApi<any>(`/products/${id}`, { method: "DELETE" }),
};

// Features & Prioritization Endpoints
export const featuresApi = {
  list: (productId?: string) => fetchApi<any[]>(`/features${productId ? `?product_id=${productId}` : ""}`),
  create: (data: any) => fetchApi<any>("/features", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: any) => fetchApi<any>(`/features/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  prioritize: (productId: string, weights?: any) => fetchApi<any[]>("/features/prioritize", { 
    method: "POST", 
    body: JSON.stringify({ product_id: productId, ...weights }) 
  }),
  delete: (id: string) => fetchApi<any>(`/features/${id}`, { method: "DELETE" }),
};

// Customer Feedback & Sentiment Endpoints
export const feedbackApi = {
  list: (params?: Record<string, string>) => {
    const q = params ? new URLSearchParams(params).toString() : "";
    return fetchApi<any[]>(`/feedback${q ? `?${q}` : ""}`);
  },
  submit: (data: any) => fetchApi<any>("/feedback", { method: "POST", body: JSON.stringify(data) }),
  summary: (productId?: string) => fetchApi<any>(`/feedback/summary${productId ? `?product_id=${productId}` : ""}`),
};

// Market Intelligence Endpoints
export const marketApi = {
  list: (productId?: string) => fetchApi<any[]>(`/market${productId ? `?product_id=${productId}` : ""}`),
  create: (data: any) => fetchApi<any>("/market", { method: "POST", body: JSON.stringify(data) }),
  swot: (productId?: string) => fetchApi<any>(`/market/swot${productId ? `?product_id=${productId}` : ""}`),
};

// Sales & Predictive Analytics Endpoints
export const analyticsApi = {
  metrics: (productId?: string) => fetchApi<any[]>(`/analytics/metrics${productId ? `?product_id=${productId}` : ""}`),
  forecast: (productId?: string, months: number = 6) => fetchApi<any>(`/analytics/forecast?months=${months}${productId ? `&product_id=${productId}` : ""}`),
  summary: (productId?: string) => fetchApi<any>(`/analytics/executive-summary${productId ? `?product_id=${productId}` : ""}`),
};

// Integrations Endpoints
export const integrationsApi = {
  list: (productId?: string) => fetchApi<any[]>(`/integrations${productId ? `?product_id=${productId}` : ""}`),
  save: (data: any) => fetchApi<any>("/integrations", { method: "POST", body: JSON.stringify(data) }),
  test: (provider: string, productId: string) => fetchApi<any>(`/integrations/test/${provider}?product_id=${productId}`, { method: "POST" }),
  sync: (provider: string, productId: string) => fetchApi<any>(`/integrations/sync/${provider}?product_id=${productId}`, { method: "POST" }),
};
