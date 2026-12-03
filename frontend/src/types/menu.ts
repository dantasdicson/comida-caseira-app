export type AddOn = {
  id: string;
  name: string;
  price: string;
};

export type MenuProduct = {
  id: string;
  name: string;
  description: string;
  price: string;
  category: string;
  available: boolean;
  image: string;
  badge: string | null;
  add_ons: AddOn[];
};

export type CartLine = {
  key: string;
  product: MenuProduct;
  quantity: number;
  selectedAddOns: AddOn[];
  notes: string;
};

export type OrderSource = "web" | "ifood" | "instagram";
export type Fulfillment = "delivery" | "pickup";
export type PaymentMethod = "pix" | "card" | "cash";
export type OrderStatus =
  | "Novo"
  | "Em Preparo"
  | "Saiu para Entrega"
  | "Pronto para Retirada"
  | "Concluído";

export type OrderLine = {
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: string;
  notes: string;
  add_ons: AddOn[];
};

export type Order = {
  id: string;
  customer_name: string;
  customer_phone: string;
  source: OrderSource;
  status: OrderStatus;
  fulfillment: Fulfillment;
  address: string | null;
  payment_method: PaymentMethod;
  cash_change_for: string | null;
  items: OrderLine[];
  subtotal: string;
  delivery_fee: string;
  total: string;
  created_at: string;
};

export type CreatedOrder = Order;

export type CheckoutDetails = {
  customerPhone: string;
  fulfillment: Fulfillment;
  address: string;
  paymentMethod: PaymentMethod;
  cashChangeFor: string | null;
};

export type AutomationPreview = {
  simulated: boolean;
  channel: string;
  order_id: string;
  message: string;
};
