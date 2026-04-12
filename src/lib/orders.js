// Save order to MySQL via API
export async function saveOrder(order) {
  try {
    console.log("Saving order to MySQL:", order.id);

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order),
    });

    const data = await res.json();
    console.log("Save order response:", res.status, data);

    if (!res.ok) {
      console.error("Failed to save order:", data.error);
      return false;
    }

    console.log("✅ Order saved to MySQL:", order.id);
    return true;
  } catch (error) {
    console.error("Failed to save order:", error);
    return false;
  }
}

// Get orders for current user from MySQL
export async function getOrders(email = null) {
  try {
    const url = email
      ? `/api/orders?email=${encodeURIComponent(email)}`
      : "/api/orders";

    const res = await fetch(url);
    const data = await res.json();
    return Array.isArray(data.orders) ? data.orders : [];
  } catch (error) {
    console.error("Failed to get orders:", error);
    return [];
  }
}