const API_BASE = '/api';

export interface Category {
  id: number;
  name: string;
  icon: string;
  sort: number;
  dishes?: Dish[];
}

export interface Dish {
  id: number;
  name: string;
  price: number;
  image: string;
  description: string;
  monthlySales: number;
  stock: number;
  isActive: boolean;
  categoryId: number;
}

export interface OrderItem {
  id: number;
  orderId: number;
  dishId: number;
  dishName: string;
  dishImage: string;
  price: number;
  quantity: number;
}

export type OrderStatus = 'pending' | 'accepted' | 'preparing' | 'delivering' | 'completed' | 'cancelled';

export interface Order {
  id: number;
  orderNo: string;
  userId?: number;
  totalAmount: number;
  status: OrderStatus;
  address: string;
  contactName: string;
  contactPhone: string;
  remark?: string;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface Stats {
  todayRevenue: number;
  todayOrders: number;
  pendingOrders: number;
  hotDishes: Array<{
    dishId: number;
    dishName: string;
    dishImage: string;
    totalQuantity: number;
  }>;
}

export interface AuthResponse {
  token: string;
  username: string;
  expiresIn: number;
}

const getAuthHeader = () => {
  const token = localStorage.getItem('admin_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const request = async <T>(url: string, options?: RequestInit): Promise<T> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...getAuthHeader(),
  };
  
  const response = await fetch(`${API_BASE}${url}`, {
    headers,
    ...options,
  });
  
  if (response.status === 401) {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_username');
    window.location.href = '/admin';
    throw new Error('登录已过期，请重新登录');
  }
  
  const data = await response.json();
  if (!data.success) {
    throw new Error(data.error || 'Request failed');
  }
  return data.data;
};

export const login = (username: string, password: string) =>
  request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) });
export const verifyToken = () => request<{ username: string }>('/auth/verify', { method: 'POST' });

export const getCategories = () => request<Category[]>('/categories');
export const getDishes = (categoryId?: number) =>
  request<Dish[]>(`/dishes${categoryId ? `?categoryId=${categoryId}` : ''}`);
export const getHotDishes = () => request<Dish[]>('/dishes/hot');
export const getDish = (id: number) => request<Dish>(`/dishes/${id}`);
export const updateDish = (id: number, data: Partial<Dish>) =>
  request<Dish>(`/dishes/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const toggleDishStatus = (id: number) =>
  request<Dish>(`/dishes/${id}/toggle`, { method: 'PATCH' });
export const createDish = (data: Partial<Dish>) =>
  request<Dish>('/dishes', { method: 'POST', body: JSON.stringify(data) });
export const deleteDish = (id: number) =>
  request<void>(`/dishes/${id}`, { method: 'DELETE' });

export const getOrders = (status?: OrderStatus) =>
  request<Order[]>(`/orders${status ? `?status=${status}` : ''}`);
export const getOrder = (id: number) => request<Order>(`/orders/${id}`);
export const createOrder = (data: {
  items: Array<{ dishId: number; dishName: string; dishImage: string; price: number; quantity: number }>;
  address: string;
  contactName: string;
  contactPhone: string;
  remark?: string;
}) => request<Order>('/orders', { method: 'POST', body: JSON.stringify(data) });
export const updateOrderStatus = (id: number, status: OrderStatus) =>
  request<Order>(`/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) });
export const cancelOrder = (id: number) =>
  request<Order>(`/orders/${id}/cancel`, { method: 'PUT' });

export const getStats = () => request<Stats>('/orders/stats');
