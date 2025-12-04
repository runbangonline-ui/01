// Updated by Codex – Static Export Compatibility Fix v1.0
const BFF_URL = process.env.NEXT_PUBLIC_BFF_URL || 'http://localhost:9000/bff';

type FetchOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: any;
  token?: string;
};

async function apiFetch<T>(path: string, options: FetchOptions = {}): Promise<T> {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (options.token) {
    headers.authorization = `Bearer ${options.token}`;
  }
  const resp = await fetch(`${BFF_URL}${path}`, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`${resp.status} ${resp.statusText}: ${text}`);
  }
  return resp.json();
}

export const CommerceAPI = {
  register: (email: string, password: string) =>
    apiFetch('/api/auth/register', { method: 'POST', body: { email, password } }),
  login: (email: string, password: string) =>
    apiFetch<{ token: string; user: { id: number; email: string } }>('/api/auth/login', {
      method: 'POST',
      body: { email, password }
    }),
  products: () => apiFetch<{ products: any[] }>('/api/products'),
  productDetail: (id: number) => apiFetch(`/api/products/${id}`),
  cart: (token: string) => apiFetch('/api/cart', { token }),
  addToCart: (token: string, productId: number, quantity = 1) =>
    apiFetch('/api/cart/add', { method: 'POST', body: { productId, quantity }, token }),
  updateCart: (token: string, id: number, quantity: number) =>
    apiFetch(`/api/cart/${id}`, { method: 'PUT', body: { quantity }, token }),
  removeCart: (token: string, id: number) => apiFetch(`/api/cart/${id}`, { method: 'DELETE', token }),
  submitOrder: (token: string) => apiFetch('/api/order/submit', { method: 'POST', token }),
  pay: (token: string, orderId: number) =>
    apiFetch('/api/payment/pay', { method: 'POST', body: { orderId }, token }),
  orderDetail: (token: string, orderId: number) => apiFetch(`/api/order/${orderId}`, { token })
};

export type CommerceOrder = {
  id: number;
  order_no: string;
  total_amount: string;
  status: string;
};

export { apiFetch };
