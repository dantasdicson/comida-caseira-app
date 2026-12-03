import pytest
from fastapi.testclient import TestClient

from app import data
from app.main import app


@pytest.fixture
def client():
    data.reset_orders()
    with TestClient(app) as test_client:
        yield test_client
    data.reset_orders()


def test_health_and_menu_are_available(client):
    assert client.get("/api/health").json() == {"status": "ok"}

    response = client.get("/api/menu")
    assert response.status_code == 200
    assert len(response.json()) == 6
    assert response.json()[0]["id"] == "frango-milanesa-fritas"
    assert response.json()[0]["price"] == "22.00"
    assert response.json()[0]["category"] == "Pratos do dia"
    assert response.json()[0]["add_ons"] == []


def test_create_order_calculates_total_from_server_menu(client):
    response = client.post(
        "/api/orders",
        json={
            "customer_name": "Ana Souza",
            "customer_phone": "84 99999-0000",
            "source": "instagram",
            "fulfillment": "delivery",
            "address": "Rua Fictícia, 10",
            "payment_method": "pix",
            "items": [
                {
                    "product_id": "frango-milanesa-fritas",
                    "quantity": 2,
                },
                {"product_id": "frango-ensopado-batata", "quantity": 1},
            ],
        },
    )

    assert response.status_code == 201
    order = response.json()
    assert order["source"] == "instagram"
    assert order["status"] == "Novo"
    assert order["customer_phone"] == "84999990000"
    assert order["subtotal"] == "64.00"
    assert order["delivery_fee"] == "5.00"
    assert order["total"] == "69.00"
    assert order["fulfillment"] == "delivery"
    assert client.get("/api/orders").json()[0]["id"] == order["id"]


def test_rejects_unknown_products_and_unsafe_text(client):
    unknown_product = client.post(
        "/api/orders",
        json={
            "customer_name": "Ana Souza",
            "customer_phone": "84999990000",
            "fulfillment": "pickup",
            "payment_method": "pix",
            "items": [{"product_id": "missing", "quantity": 1}],
        },
    )
    unsafe_name = client.post(
        "/api/orders",
        json={
            "customer_name": "<script>alert(1)</script>",
            "customer_phone": "84999990000",
            "fulfillment": "pickup",
            "payment_method": "pix",
            "items": [{"product_id": "frango-milanesa-fritas", "quantity": 1}],
        },
    )

    assert unknown_product.status_code == 422
    assert unsafe_name.status_code == 422
    assert client.get("/api/orders").json() == []


def test_automation_is_simulated_and_does_not_send_messages(client):
    order_response = client.post(
        "/api/orders",
        json={
            "customer_name": "Ana Souza",
            "customer_phone": "84999990000",
            "fulfillment": "pickup",
            "payment_method": "pix",
            "items": [{"product_id": "frango-milanesa-fritas", "quantity": 1}],
        },
    )
    order_id = order_response.json()["id"]

    response = client.post(
        "/api/automation/simulate",
        json={"order_id": order_id, "status": "Em Preparo"},
    )

    assert response.status_code == 200
    assert response.json()["simulated"] is True
    assert response.json()["channel"] == "WhatsApp (simulação)"
    assert "está sendo preparado" in response.json()["message"]


def test_automation_rejects_missing_order(client):
    response = client.post(
        "/api/automation/simulate",
        json={
            "order_id": "f421d82e-8e41-4ab0-811f-edc882448d6a",
            "status": "Novo",
        },
    )

    assert response.status_code == 404


def test_rejects_add_on_not_offered_for_product(client):
    response = client.post(
        "/api/orders",
        json={
            "customer_name": "Ana Souza",
            "customer_phone": "84999990000",
            "fulfillment": "pickup",
            "payment_method": "pix",
            "items": [
                {
                    "product_id": "frango-milanesa-fritas",
                    "quantity": 1,
                    "add_on_ids": ["bacon"],
                }
            ],
        },
    )

    assert response.status_code == 422
    assert client.get("/api/orders").json() == []


def test_pickup_has_no_delivery_fee_and_rejects_invalid_delivery_details(client):
    pickup_order = client.post(
        "/api/orders",
        json={
            "customer_name": "Ana Souza",
            "customer_phone": "84999990000",
            "fulfillment": "pickup",
            "payment_method": "cash",
            "cash_change_for": "50.00",
            "items": [
                {"product_id": "frango-milanesa-fritas", "quantity": 1}
            ],
        },
    )
    delivery_without_address = client.post(
        "/api/orders",
        json={
            "customer_name": "Ana Souza",
            "customer_phone": "84999990000",
            "fulfillment": "delivery",
            "payment_method": "pix",
            "items": [
                {"product_id": "frango-milanesa-fritas", "quantity": 1}
            ],
        },
    )
    invalid_change = client.post(
        "/api/orders",
        json={
            "customer_name": "Ana Souza",
            "customer_phone": "84999990000",
            "fulfillment": "delivery",
            "address": "Rua Fictícia, 10",
            "payment_method": "cash",
            "cash_change_for": "10.00",
            "items": [
                {"product_id": "frango-milanesa-fritas", "quantity": 1}
            ],
        },
    )

    assert pickup_order.status_code == 201
    assert pickup_order.json()["delivery_fee"] == "0.00"
    assert pickup_order.json()["total"] == "22.00"
    assert pickup_order.json()["address"] is None
    assert delivery_without_address.status_code == 422
    assert invalid_change.status_code == 422


def test_demo_orders_and_fulfillment_aware_status_flow(client):
    created = client.post("/api/demo/orders", json={"source": "ifood"})
    assert created.status_code == 201
    order_id = created.json()["id"]
    assert created.json()["source"] == "ifood"

    preparing = client.post(
        f"/api/orders/{order_id}/status",
        json={"status": "Em Preparo"},
    )
    ready = client.post(
        f"/api/orders/{order_id}/status",
        json={"status": "Saiu para Entrega"},
    )
    completed = client.post(
        f"/api/orders/{order_id}/status",
        json={"status": "Concluído"},
    )

    assert preparing.status_code == 200
    assert ready.status_code == 200
    assert completed.status_code == 200

    invalid_flow = client.post(
        f"/api/orders/{order_id}/status",
        json={"status": "Novo"},
    )
    assert invalid_flow.status_code == 409


def test_pickup_has_a_separate_ready_status(client):
    created = client.post(
        "/api/orders",
        json={
            "customer_name": "Ana Souza",
            "customer_phone": "84999990000",
            "fulfillment": "pickup",
            "payment_method": "pix",
            "items": [
                {"product_id": "frango-milanesa-fritas", "quantity": 1}
            ],
        },
    )
    order_id = created.json()["id"]
    client.post(
        f"/api/orders/{order_id}/status",
        json={"status": "Em Preparo"},
    )
    ready = client.post(
        f"/api/orders/{order_id}/status",
        json={"status": "Pronto para Retirada"},
    )

    assert ready.status_code == 200
    assert ready.json()["status"] == "Pronto para Retirada"


def test_cors_allows_configured_frontend_origin_only(client):
    allowed_origins = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]
    for origin in allowed_origins:
        allowed = client.options(
            "/api/menu",
            headers={
                "Origin": origin,
                "Access-Control-Request-Method": "GET",
            },
        )
        assert allowed.headers.get("access-control-allow-origin") == origin

    denied = client.options(
        "/api/menu",
        headers={
            "Origin": "https://untrusted.example",
            "Access-Control-Request-Method": "GET",
        },
    )

    assert "access-control-allow-origin" not in denied.headers
