import type {
  AutomationPreview,
  CartLine,
  CheckoutDetails,
  CreatedOrder,
  MenuProduct,
  Order,
  OrderStatus,
} from "@/types/menu";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ??
  (typeof window === "undefined"
    ? "http://127.0.0.1:8000"
    : `http://${window.location.hostname}:8000`)
).replace(/\/+$/, "");

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...init?.headers,
      },
      cache: "no-store",
    });
  } catch {
    throw new Error(
      "Não foi possível conectar à API. Confirme se o backend está em execução.",
    );
  }

  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    const detail =
      typeof body === "object" &&
      body !== null &&
      "detail" in body &&
      typeof body.detail === "string"
        ? body.detail
        : "A solicitação não pôde ser concluída.";
    throw new Error(detail);
  }

  return (await response.json()) as T;
}

export function getMenu(): Promise<MenuProduct[]> {
  return request<MenuProduct[]>("/api/menu");
}

export function getOrders(): Promise<Order[]> {
  return request<Order[]>("/api/orders");
}

export async function placeOrder(
  customerName: string,
  lines: CartLine[],
  details: CheckoutDetails,
): Promise<CreatedOrder> {
  return request<CreatedOrder>("/api/orders", {
    method: "POST",
    body: JSON.stringify({
      customer_name: customerName,
      customer_phone: details.customerPhone,
      source: "web",
      fulfillment: details.fulfillment,
      address: details.fulfillment === "delivery" ? details.address : "",
      payment_method: details.paymentMethod,
      cash_change_for: details.cashChangeFor,
      items: lines.map((line) => ({
        product_id: line.product.id,
        quantity: line.quantity,
        notes: line.notes,
        add_on_ids: line.selectedAddOns.map((addOn) => addOn.id),
      })),
    }),
  });
}

export function createDemoOrder(source: "ifood" | "instagram"): Promise<Order> {
  return request<Order>("/api/demo/orders", {
    method: "POST",
    body: JSON.stringify({ source }),
  });
}

export function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
): Promise<Order> {
  return request<Order>(`/api/orders/${orderId}/status`, {
    method: "POST",
    body: JSON.stringify({ status }),
  });
}

export function simulateWhatsApp(
  orderId: string,
  status: OrderStatus = "Novo",
): Promise<AutomationPreview> {
  return request<AutomationPreview>("/api/automation/simulate", {
    method: "POST",
    body: JSON.stringify({ order_id: orderId, status }),
  });
}
