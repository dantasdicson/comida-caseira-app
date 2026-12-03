from copy import deepcopy
from decimal import Decimal


MENU = [
    {
        "id": "frango-milanesa-fritas",
        "name": "Frango à Milanesa com Fritas",
        "description": (
            "Filé de frango empanado e crocante, acompanhado de batatas "
            "fritas sequinhas."
        ),
        "price": Decimal("22.00"),
        "category": "Pratos do dia",
        "available": True,
        "image": (
            "https://images.unsplash.com/photo-1562967914-608f82629710"
            "?auto=format&fit=crop&w=900&q=82"
        ),
        "badge": "PRATO COMPLETO",
        "add_ons": [],
    },
    {
        "id": "carre-a-cavalo-pure",
        "name": "Carré a Cavalo com Purê",
        "description": (
            "Carré suíno grelhado, ovo frito com gema mole e purê de batata "
            "caseiro."
        ),
        "price": Decimal("22.00"),
        "category": "Pratos do dia",
        "available": True,
        "image": (
            "https://images.unsplash.com/photo-1544025162-d76694265947"
            "?auto=format&fit=crop&w=900&q=82"
        ),
        "badge": "PRATO COMPLETO",
        "add_ons": [],
    },
    {
        "id": "figado-pure",
        "name": "Fígado com Purê de Batata",
        "description": (
            "Tiras de fígado acebolado e macio, acompanhadas de purê de "
            "batata caseiro."
        ),
        "price": Decimal("20.00"),
        "category": "Pratos do dia",
        "available": True,
        "image": (
            "https://images.unsplash.com/photo-1514944288352-fffac99f0bdf"
            "?auto=format&fit=crop&w=900&q=82"
        ),
        "badge": "PRATO COMPLETO",
        "add_ons": [],
    },
    {
        "id": "frango-grelhado-salada",
        "name": "Frango Grelhado com Salada",
        "description": (
            "Peito de frango temperado no alho e ervas, servido com salada "
            "verde fresca."
        ),
        "price": Decimal("20.00"),
        "category": "Pratos do dia",
        "available": True,
        "image": (
            "https://images.unsplash.com/photo-1532550907401-a500c9a57435"
            "?auto=format&fit=crop&w=900&q=82"
        ),
        "badge": "PRATO COMPLETO",
        "add_ons": [],
    },
    {
        "id": "frango-parmegiana-fritas",
        "name": "Frango à Parmegiana com Fritas",
        "description": (
            "Frango empanado com molho de tomate caseiro, queijo derretido "
            "e fritas."
        ),
        "price": Decimal("25.00"),
        "category": "Pratos do dia",
        "available": True,
        "image": (
            "https://images.unsplash.com/photo-1632778149955-e80f8ceca2e8"
            "?auto=format&fit=crop&w=900&q=82"
        ),
        "badge": "PRATO COMPLETO",
        "add_ons": [],
    },
    {
        "id": "frango-ensopado-batata",
        "name": "Frango Ensopado com Batata",
        "description": (
            "Frango suculento cozido lentamente no molho especial da casa "
            "com batatas."
        ),
        "price": Decimal("20.00"),
        "category": "Pratos do dia",
        "available": True,
        "image": (
            "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d"
            "?auto=format&fit=crop&w=900&q=82"
        ),
        "badge": "PRATO COMPLETO",
        "add_ons": [],
    },
]

ORDERS: list[dict] = []


def public_menu() -> list[dict]:
    """Return menu values as JSON-friendly copies, with prices in BRL."""
    return [
        {
            key: value
            for key, value in item.items()
            if key != "add_ons"
        }
        | {
            "price": str(item["price"]),
            "add_ons": [
                {**add_on, "price": str(add_on["price"])}
                for add_on in item["add_ons"]
            ],
        }
        for item in deepcopy(MENU)
    ]


def reset_orders() -> None:
    """Clear in-memory orders. Intended for isolated tests."""
    ORDERS.clear()
