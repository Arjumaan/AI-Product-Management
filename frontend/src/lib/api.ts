const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8001/api";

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
  loginAs: (role: string) => fetchApi<any>(`/auth/login-as/${role}`, { method: "POST" }),
  verifyEmail: (token: string) => fetchApi<any>("/auth/verify-email", { method: "POST", body: JSON.stringify({ token }) }),
  getMe: () => fetchApi<any>("/auth/me"),
  listUsers: () => fetchApi<any[]>("/auth/users"),
  updateUserRole: (userId: string, role: string) => fetchApi<any>(`/auth/users/${userId}/role`, { method: "PUT", body: JSON.stringify({ role }) }),
  updateProfile: (data: any) => fetchApi<any>("/auth/profile", { method: "PUT", body: JSON.stringify(data) }),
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
  reportUrl: (productId?: string, format: "csv" | "json" = "csv") =>
    `${API_BASE}/analytics/report?format=${format}${productId ? `&product_id=${productId}` : ""}`,
};

// Project Management Integrations Endpoints (Trello & Jira)
export const integrationsApi = {
  get: (productId?: string, provider?: string) => {
    const params = new URLSearchParams();
    if (productId) params.set("product_id", productId);
    if (provider) params.set("provider", provider);
    const q = params.toString();
    return fetchApi<any[]>(`/integrations${q ? `?${q}` : ""}`);
  },
  save: (data: any) => fetchApi<any>("/integrations", { method: "POST", body: JSON.stringify(data) }),
  test: (productId: string, provider: string = "TRELLO") =>
    fetchApi<any>(`/integrations/test?product_id=${productId}&provider=${provider}`, { method: "POST" }),
  sync: (productId: string, provider: string = "TRELLO") =>
    fetchApi<any>(`/integrations/sync?product_id=${productId}&provider=${provider}`, { method: "POST" }),
};

export const trelloApi = integrationsApi;

// OmniAI Inbuilt Brain Endpoints
export const aiBrainApi = {
  bootstrapProduct: (data: {
    name: string;
    description: string;
    stage?: string;
    target_market?: string;
    product_id?: string;
  }) => fetchApi<any>("/ai/bootstrap-product", { method: "POST", body: JSON.stringify(data) }),
  myTasks: (productId?: string) =>
    fetchApi<any>(`/ai/my-tasks${productId ? `?product_id=${productId}` : ""}`),
  ask: (prompt: string, productId?: string) =>
    fetchApi<any>("/ai/ask", { method: "POST", body: JSON.stringify({ prompt, product_id: productId }) }),
};
