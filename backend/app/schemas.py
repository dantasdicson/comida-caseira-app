import re
from datetime import datetime
from decimal import Decimal
from enum import Enum
from typing import Annotated, Literal
from uuid import UUID

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
    model_validator,
)


class OrderSource(str, Enum):
    web = "web"
    ifood = "ifood"
    instagram = "instagram"


class OrderStatus(str, Enum):
    new = "Novo"
    preparing = "Em Preparo"
    out_for_delivery = "Saiu para Entrega"
    ready_for_pickup = "Pronto para Retirada"
    completed = "Concluído"


class Fulfillment(str, Enum):
    delivery = "delivery"
    pickup = "pickup"


class PaymentMethod(str, Enum):
    pix = "pix"
    card = "card"
    cash = "cash"


def clean_plain_text(value: str) -> str:
    cleaned = re.sub(r"[\x00-\x1f\x7f]", "", value).strip()
    if not cleaned or "<" in cleaned or ">" in cleaned:
        raise ValueError("Informe texto simples válido.")
    return cleaned


class MenuItem(BaseModel):
    id: str
    name: str
    description: str
    price: Decimal
    category: str
    available: bool
    image: str
    badge: str | None
    add_ons: list["MenuAddOn"]


class MenuAddOn(BaseModel):
    id: str
    name: str
    price: Decimal


class OrderItemCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    product_id: Annotated[str, Field(min_length=1, max_length=60)]
    quantity: Annotated[int, Field(ge=1, le=20)]
    notes: Annotated[str, Field(max_length=200)] = ""
    add_on_ids: Annotated[list[str], Field(max_length=5)] = Field(
        default_factory=list,
    )

    @field_validator("notes")
    @classmethod
    def sanitize_notes(cls, value: str) -> str:
        if not value.strip():
            return ""
        return clean_plain_text(value)

    @field_validator("add_on_ids")
    @classmethod
    def unique_add_ons(cls, value: list[str]) -> list[str]:
        if len(set(value)) != len(value):
            raise ValueError("Não repita adicionais no mesmo item.")
        return value


class OrderCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    customer_name: Annotated[str, Field(min_length=2, max_length=80)]
    customer_phone: Annotated[str, Field(min_length=10, max_length=20)]
    source: OrderSource = OrderSource.web
    fulfillment: Fulfillment
    address: Annotated[str, Field(max_length=200)] = ""
    payment_method: PaymentMethod
    cash_change_for: Annotated[Decimal, Field(gt=0)] | None = None
    items: Annotated[list[OrderItemCreate], Field(min_length=1, max_length=20)]

    @field_validator("customer_name")
    @classmethod
    def sanitize_customer_name(cls, value: str) -> str:
        return clean_plain_text(value)

    @field_validator("customer_phone")
    @classmethod
    def validate_customer_phone(cls, value: str) -> str:
        digits = re.sub(r"\D", "", value)
        if not 10 <= len(digits) <= 13:
            raise ValueError("Informe um telefone demonstrativo válido.")
        return digits

    @field_validator("address")
    @classmethod
    def sanitize_address(cls, value: str) -> str:
        if not value.strip():
            return ""
        return clean_plain_text(value)

    @model_validator(mode="after")
    def validate_fulfillment_details(self) -> "OrderCreate":
        if self.fulfillment == Fulfillment.delivery and not self.address:
            raise ValueError("Informe o endereço fictício para a entrega.")
        if self.fulfillment == Fulfillment.pickup and self.address:
            raise ValueError("Retirada não deve incluir endereço.")
        if self.payment_method != PaymentMethod.cash and self.cash_change_for:
            raise ValueError("Troco só pode ser informado para pagamento em dinheiro.")
        return self


class DemoOrderCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    source: Literal["ifood", "instagram"]

class OrderLine(BaseModel):
    product_id: str
    product_name: str
    quantity: int
    unit_price: Decimal
    notes: str
    add_ons: list["OrderLineAddOn"]


class OrderLineAddOn(BaseModel):
    id: str
    name: str
    price: Decimal


class Order(BaseModel):
    id: UUID
    customer_name: str
    customer_phone: str
    source: OrderSource
    status: OrderStatus
    fulfillment: Fulfillment
    address: str | None
    payment_method: PaymentMethod
    cash_change_for: Decimal | None
    items: list[OrderLine]
    subtotal: Decimal
    delivery_fee: Decimal
    total: Decimal
    created_at: datetime


class AutomationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    order_id: UUID
    status: OrderStatus


class OrderStatusUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: OrderStatus


class AutomationResponse(BaseModel):
    simulated: bool = True
    channel: str = "WhatsApp (simulação)"
    order_id: UUID
    message: str
