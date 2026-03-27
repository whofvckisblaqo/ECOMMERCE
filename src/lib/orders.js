// Save a new order to localStorage
export function saveOrder(order) {
  const existing = getOrders();
  const updated = [order, ...existing];
  localStorage.setItem("blaqo_orders", JSON.stringify(updated));
}

// Get all orders from localStorage
export function getOrders() {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem("blaqo_orders");
  return data ? JSON.parse(data) : [];
}

// Clear all orders (optional utility)
export function clearOrders() {
  localStorage.removeItem("blaqo_orders");
}