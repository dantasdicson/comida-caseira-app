import os
from datetime import datetime, timezone
from decimal import Decimal
from uuid import UUID, uuid4

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware

from app import data
from app.schemas import (
    AutomationRequest,
    AutomationResponse,
    DemoOrderCreate,
    Fulfillment,
    MenuItem,
    Order,
    OrderCreate,
    OrderLine,
    OrderStatusUpdate,
    OrderStatus,
    PaymentMethod,
)

DELIVERY_FEE = Decimal("5.00")

FRONTEND_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "FRONTEND_ORIGINS",
        "http://localhost:3000,http://127.0.0.1:3000",
    ).split(",")
    if origin.strip()
]

app = FastAPI(
    title="Delivery Omnichannel Demo API",
    description="API demonstrativa com cardápio e pedidos mantidos em memória.",
    version="0.1.0",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/menu", response_model=list[MenuItem])
def list_menu() -> list[dict]:
    return data.public_menu()


@app.get("/api/orders", response_model=list[Order])
def list_orders() -> list[dict]:
    return list(reversed(data.ORDERS))


def build_order(payload: OrderCreate) -> dict:
    menu_by_id = {item["id"]: item for item in data.MENU}
    lines: list[OrderLine] = []
    subtotal = Decimal("0.00")

    for requested_item in payload.items:
        product = menu_by_id.get(requested_item.product_id)
        if product is None or not product["available"]:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail="Um ou mais pratos não estão disponíveis.",
            )

        available_add_ons = {
            add_on["id"]: add_on for add_on in product["add_ons"]
        }
        if any(
            add_on_id not in available_add_ons
            for add_on_id in requested_item.add_on_ids
        ):
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail="Um ou mais adicionais não estão disponíveis para este prato.",
            )

        selected_add_ons = [
            available_add_ons[add_on_id]
            for add_on_id in requested_item.add_on_ids
        ]
        lines.append(
            OrderLine(
                product_id=product["id"],
                product_name=product["name"],
                quantity=requested_item.quantity,
                unit_price=product["price"],
                notes=requested_item.notes,
                add_ons=selected_add_ons,
            )
        )
        item_price = product["price"] + sum(
            (add_on["price"] for add_on in selected_add_ons),
            Decimal("0.00"),
        )
        subtotal += item_price * requested_item.quantity

    delivery_fee = (
        DELIVERY_FEE
        if payload.fulfillment == Fulfillment.delivery
        else Decimal("0.00")
    )
    total = (subtotal + delivery_fee).quantize(Decimal("0.01"))
    if (
        payload.cash_change_for is not None
        and payload.cash_change_for < total
    ):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="O valor para troco deve cobrir o total do pedido.",
        )

    order = Order(
        id=uuid4(),
        customer_name=payload.customer_name,
        customer_phone=payload.customer_phone,
        source=payload.source,
        status=OrderStatus.new,
        fulfillment=payload.fulfillment,
        address=(
            payload.address
            if payload.fulfillment == Fulfillment.delivery
            else None
        ),
        payment_method=payload.payment_method,
        cash_change_for=payload.cash_change_for,
        items=lines,
        subtotal=subtotal.quantize(Decimal("0.01")),
        delivery_fee=delivery_fee,
        total=total,
        created_at=datetime.now(timezone.utc),
    )
    return order.model_dump(mode="json")


@app.post(
    "/api/orders",
    response_model=Order,
    status_code=status.HTTP_201_CREATED,
)
def create_order(payload: OrderCreate) -> dict:
    saved_order = build_order(payload)
    data.ORDERS.append(saved_order)
    return saved_order


@app.post(
    "/api/demo/orders",
    response_model=Order,
    status_code=status.HTTP_201_CREATED,
)
def create_demo_order(payload: DemoOrderCreate) -> dict:
    product_id = (
        "frango-milanesa-fritas"
        if payload.source == "ifood"
        else "frango-parmegiana-fritas"
    )
    demo_order = OrderCreate(
        customer_name="Pedido de demonstração",
        customer_phone="84999990000",
        source=payload.source,
        fulfillment=Fulfillment.delivery,
        address="Endereço fictício para demonstração",
        payment_method=PaymentMethod.pix,
        items=[{"product_id": product_id, "quantity": 1}],
    )
    saved_order = build_order(demo_order)
    data.ORDERS.append(saved_order)
    return saved_order


@app.post("/api/orders/{order_id}/status", response_model=Order)
def update_order_status(
    order_id: UUID,
    payload: OrderStatusUpdate,
) -> dict:
    order = next(
        (item for item in data.ORDERS if item["id"] == str(order_id)),
        None,
    )
    if order is None:
        raise HTTPException(status_code=404, detail="Pedido não encontrado.")

    current_status = OrderStatus(order["status"])
    next_status_by_current = {
        OrderStatus.new: OrderStatus.preparing,
        OrderStatus.preparing: (
            OrderStatus.out_for_delivery
            if order["fulfillment"] == Fulfillment.delivery.value
            else OrderStatus.ready_for_pickup
        ),
        OrderStatus.out_for_delivery: OrderStatus.completed,
        OrderStatus.ready_for_pickup: OrderStatus.completed,
    }
    if next_status_by_current.get(current_status) != payload.status:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Essa mudança não corresponde à próxima etapa do pedido.",
        )

    order["status"] = payload.status.value
    return order


@app.post("/api/automation/simulate", response_model=AutomationResponse)
def simulate_automation(payload: AutomationRequest) -> AutomationResponse:
    order = next(
        (item for item in data.ORDERS if item["id"] == str(payload.order_id)),
        None,
    )
    if order is None:
        raise HTTPException(status_code=404, detail="Pedido não encontrado.")

    messages = {
        OrderStatus.new: "Recebemos seu pedido e já vamos começar a prepará-lo.",
        OrderStatus.preparing: "Seu pedido está sendo preparado.",
        OrderStatus.out_for_delivery: "Seu pedido saiu para entrega.",
        OrderStatus.ready_for_pickup: "Seu pedido está pronto para retirada.",
        OrderStatus.completed: "Pedido concluído. Agradecemos pela preferência!",
    }
    return AutomationResponse(
        order_id=payload.order_id,
        message=f"Olá, {order['customer_name']}! {messages[payload.status]}",
    )
