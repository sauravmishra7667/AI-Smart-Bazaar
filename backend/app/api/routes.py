import secrets
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional
from ..services.catalog import PRODUCTS
from ..services.ai_service import shopping_answer

router = APIRouter()

DEMO_LOGIN_EMAIL = "demo@smartbazaar.test"
DEMO_LOGIN_PASSWORD = "BazaarDemo123!"

class Login(BaseModel):
    email: str = Field(min_length=1, max_length=254)
    password: str = Field(min_length=1, max_length=128)

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)

class CartItem(BaseModel):
    product_id: int
    quantity: int = Field(default=1, ge=1, le=99)

@router.get("/health")
def health():
    return {"status": "ok", "service": "ai-smart-bazaar"}

@router.get("/products")
def products(q: Optional[str] = None, category: Optional[str] = None, max_price: Optional[float] = None):
    items = PRODUCTS
    if q:
        ql = q.lower()
        items = [p for p in items if ql in (p["name"] + " " + p["description"] + " " + p["category"]).lower()]
    if category:
        items = [p for p in items if p["category"].lower() == category.lower()]
    if max_price is not None:
        items = [p for p in items if p["price"] <= max_price]
    return {"items": items, "total": len(items)}

@router.get("/products/{product_id}")
def product(product_id: int):
    item = next((p for p in PRODUCTS if p["id"] == product_id), None)
    if not item:
        raise HTTPException(404, "Product not found")
    return item

@router.post("/auth/login")
def login(data: Login):
    email = data.email.strip().casefold().encode("utf-8")
    expected_email = DEMO_LOGIN_EMAIL.encode("utf-8")
    password = data.password.encode("utf-8")
    expected_password = DEMO_LOGIN_PASSWORD.encode("utf-8")
    if not secrets.compare_digest(email, expected_email) or not secrets.compare_digest(password, expected_password):
        raise HTTPException(status_code=401, detail="Invalid demo email or password.")

    return {"access_token": "demo-token", "token_type": "bearer", "role": "customer", "email": data.email}

@router.post("/ai/chat")
def ai_chat(data: ChatRequest):
    return shopping_answer(data.message, PRODUCTS)

@router.get("/recommendations/{user_id}")
def recommendations(user_id: int):
    return {"user_id": user_id, "items": PRODUCTS[:4], "strategy": "hybrid-demo"}

@router.post("/cart/validate")
def validate_cart(items: list[CartItem]):
    result = []
    total = 0.0
    for item in items:
        p = next((x for x in PRODUCTS if x["id"] == item.product_id), None)
        if not p:
            raise HTTPException(400, f"Product {item.product_id} not found")
        if item.quantity > p["stock"]:
            raise HTTPException(400, f"Insufficient stock for {p['name']}")
        subtotal = p["price"] * item.quantity
        total += subtotal
        result.append({"product": p, "quantity": item.quantity, "subtotal": subtotal})
    return {"items": result, "subtotal": total, "shipping": 0 if total >= 999 else 79, "total": total + (0 if total >= 999 else 79)}
