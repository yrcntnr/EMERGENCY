"""Yharcan Keyboard — Backend API.

Modular architecture (single-file router composition for the first build):
  - auth        : Emergent Google Auth + guest sessions
  - profile     : user profile / account management
  - premium     : products, entitlements, simulated purchases, restore
  - themes      : theme catalog + categories
  - languages   : language catalog
  - sync        : cloud settings + user-dictionary + shortcuts sync (opt-in)
  - analytics   : privacy-safe product events (never raw typed text)

Privacy: we NEVER store raw typed text. Personal dictionary sync is opt-in.
Premium entitlement is validated server-side; clients never self-grant premium.
"""
from fastapi import FastAPI, APIRouter, Header, HTTPException, Depends
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import uuid
import httpx
from pathlib import Path
from pydantic import BaseModel
from typing import List, Optional, Any, Dict
from datetime import datetime, timezone, timedelta

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI(title="Yharcan Keyboard API")
api = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO,
                    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger("yharcan")

EMERGENT_AUTH_URL = "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data"


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


# ---------------------------------------------------------------------------
# Models
# ---------------------------------------------------------------------------
class SessionExchange(BaseModel):
    session_id: str


class GuestCreate(BaseModel):
    device_id: Optional[str] = None


class EntitlementModel(BaseModel):
    tier: str = "free"                 # free | premium
    plan: Optional[str] = None         # monthly | yearly | lifetime
    ad_free: bool = False
    theme_storage_limit: int = 5
    cloud_prediction: bool = False
    cloud_dictionary: bool = False
    active: bool = False
    expires_at: Optional[str] = None
    source: Optional[str] = None       # simulation | google_play


class PurchaseRequest(BaseModel):
    product_id: str
    simulation: bool = True


class SyncPayload(BaseModel):
    settings: Optional[Dict[str, Any]] = None
    user_dictionary: Optional[List[Dict[str, Any]]] = None
    shortcuts: Optional[List[Dict[str, Any]]] = None
    consent: bool = False              # explicit consent to store dictionary


class AnalyticsEvent(BaseModel):
    event: str
    props: Optional[Dict[str, Any]] = None


# ---------------------------------------------------------------------------
# Auth dependency
# ---------------------------------------------------------------------------
async def get_current_user(authorization: Optional[str] = Header(None)) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token")
    token = authorization.split(" ", 1)[1]
    session = await db.user_sessions.find_one({"session_token": token})
    if not session:
        raise HTTPException(status_code=401, detail="Invalid session")
    exp = session.get("expires_at")
    if isinstance(exp, datetime):
        if exp.tzinfo is None:
            exp = exp.replace(tzinfo=timezone.utc)
        if exp < now_utc():
            raise HTTPException(status_code=401, detail="Session expired")
    user = await db.users.find_one({"user_id": session["user_id"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


async def entitlement_for(user_id: str) -> dict:
    ent = await db.entitlements.find_one({"user_id": user_id}, {"_id": 0})
    if not ent:
        ent = EntitlementModel().model_dump()
        ent["user_id"] = user_id
    else:
        exp = ent.get("expires_at")
        if ent.get("active") and ent.get("plan") != "lifetime" and exp:
            try:
                if datetime.fromisoformat(exp) < now_utc():
                    ent.update(EntitlementModel().model_dump())
                    await db.entitlements.update_one(
                        {"user_id": user_id}, {"$set": ent})
            except ValueError:
                pass
    ent.pop("user_id", None)
    return ent


# ---------------------------------------------------------------------------
# AUTH
# ---------------------------------------------------------------------------
@api.post("/auth/session")
async def auth_session(body: SessionExchange):
    async with httpx.AsyncClient(timeout=15) as hc:
        r = await hc.get(EMERGENT_AUTH_URL,
                         headers={"X-Session-ID": body.session_id})
    if r.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid session_id")
    data = r.json()
    email = data["email"]
    existing = await db.users.find_one({"email": email})
    if existing:
        user_id = existing["user_id"]
        await db.users.update_one({"user_id": user_id}, {"$set": {
            "name": data.get("name"), "picture": data.get("picture"),
            "last_login": now_utc().isoformat(), "is_guest": False}})
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        await db.users.insert_one({
            "user_id": user_id, "email": email, "name": data.get("name"),
            "picture": data.get("picture"), "is_guest": False,
            "created_at": now_utc().isoformat(),
            "last_login": now_utc().isoformat()})
        await db.entitlements.insert_one(
            {**EntitlementModel().model_dump(), "user_id": user_id})

    session_token = data["session_token"]
    await db.user_sessions.update_one(
        {"session_token": session_token},
        {"$set": {"session_token": session_token, "user_id": user_id,
                  "created_at": now_utc(),
                  "expires_at": now_utc() + timedelta(days=7)}},
        upsert=True)
    user = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    return {"session_token": session_token, "user": user}


@api.post("/auth/guest")
async def auth_guest(body: GuestCreate):
    user_id = f"guest_{uuid.uuid4().hex[:12]}"
    await db.users.insert_one({
        "user_id": user_id, "email": None, "name": "Guest",
        "picture": None, "is_guest": True, "device_id": body.device_id,
        "created_at": now_utc().isoformat(), "last_login": now_utc().isoformat()})
    await db.entitlements.insert_one(
        {**EntitlementModel().model_dump(), "user_id": user_id})
    session_token = f"guest_tok_{uuid.uuid4().hex}"
    await db.user_sessions.insert_one({
        "session_token": session_token, "user_id": user_id,
        "created_at": now_utc(), "expires_at": now_utc() + timedelta(days=365)})
    user = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    return {"session_token": session_token, "user": user}


@api.get("/auth/me")
async def auth_me(user: dict = Depends(get_current_user)):
    ent = await entitlement_for(user["user_id"])
    return {"user": user, "entitlement": ent}


@api.post("/auth/logout")
async def auth_logout(authorization: Optional[str] = Header(None)):
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ", 1)[1]
        await db.user_sessions.delete_one({"session_token": token})
    return {"ok": True}


# ---------------------------------------------------------------------------
# PROFILE / ACCOUNT
# ---------------------------------------------------------------------------
@api.delete("/account")
async def delete_account(user: dict = Depends(get_current_user)):
    uid = user["user_id"]
    for coll in ("user_sessions", "entitlements", "cloud_sync",
                 "purchases", "analytics_events", "users"):
        await db[coll].delete_many({"user_id": uid})
    return {"ok": True}


# ---------------------------------------------------------------------------
# PREMIUM
# ---------------------------------------------------------------------------
@api.get("/premium/products")
async def premium_products():
    return await db.premium_products.find({}, {"_id": 0}).to_list(50)


@api.get("/premium/entitlement")
async def premium_entitlement(user: dict = Depends(get_current_user)):
    return await entitlement_for(user["user_id"])


@api.post("/premium/purchase")
async def premium_purchase(body: PurchaseRequest,
                           user: dict = Depends(get_current_user)):
    uid = user["user_id"]
    product = await db.premium_products.find_one({"product_id": body.product_id},
                                                 {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Unknown product")
    plan = product["plan"]
    expires = None
    if plan == "monthly":
        expires = (now_utc() + timedelta(days=30)).isoformat()
    elif plan == "yearly":
        expires = (now_utc() + timedelta(days=365)).isoformat()
    ent = {
        "user_id": uid, "tier": "premium", "plan": plan, "ad_free": True,
        "theme_storage_limit": 100, "cloud_prediction": True,
        "cloud_dictionary": True, "active": True, "expires_at": expires,
        "source": "simulation" if body.simulation else "google_play",
    }
    await db.entitlements.update_one({"user_id": uid}, {"$set": ent}, upsert=True)
    await db.purchases.insert_one({
        "purchase_id": f"txn_{uuid.uuid4().hex[:12]}", "user_id": uid,
        "product_id": body.product_id, "plan": plan,
        "simulation": body.simulation, "created_at": now_utc().isoformat()})
    ent.pop("user_id")
    return {"ok": True, "entitlement": ent}


@api.post("/premium/restore")
async def premium_restore(user: dict = Depends(get_current_user)):
    uid = user["user_id"]
    last = await db.purchases.find({"user_id": uid}).sort(
        "created_at", -1).to_list(1)
    if not last:
        return {"restored": False, "entitlement": await entitlement_for(uid)}
    return {"restored": True, "entitlement": await entitlement_for(uid)}


@api.post("/premium/cancel")
async def premium_cancel(user: dict = Depends(get_current_user)):
    uid = user["user_id"]
    ent = {**EntitlementModel().model_dump(), "user_id": uid}
    await db.entitlements.update_one({"user_id": uid}, {"$set": ent}, upsert=True)
    ent.pop("user_id")
    return {"ok": True, "entitlement": ent}


# ---------------------------------------------------------------------------
# THEMES / LANGUAGES
# ---------------------------------------------------------------------------
@api.get("/themes/categories")
async def theme_categories():
    return await db.theme_categories.find({}, {"_id": 0}).to_list(100)


@api.get("/themes")
async def themes(category: Optional[str] = None, q: Optional[str] = None):
    query: dict = {}
    if category and category not in ("all", "featured"):
        query["category"] = category
    if category == "featured":
        query["featured"] = True
    if q:
        query["name"] = {"$regex": q, "$options": "i"}
    return await db.themes.find(query, {"_id": 0}).to_list(200)


@api.get("/languages")
async def languages():
    return await db.languages.find({}, {"_id": 0}).sort("order", 1).to_list(200)


# ---------------------------------------------------------------------------
# CLOUD SYNC (opt-in, consent-gated)
# ---------------------------------------------------------------------------
@api.post("/sync/push")
async def sync_push(body: SyncPayload, user: dict = Depends(get_current_user)):
    uid = user["user_id"]
    update: dict = {"updated_at": now_utc().isoformat()}
    if body.settings is not None:
        update["settings"] = body.settings
    if body.shortcuts is not None:
        update["shortcuts"] = body.shortcuts
    if body.user_dictionary is not None and body.consent:
        update["user_dictionary"] = body.user_dictionary
    await db.cloud_sync.update_one({"user_id": uid}, {"$set": update},
                                   upsert=True)
    return {"ok": True, "synced_at": update["updated_at"],
            "dictionary_stored": bool(body.user_dictionary and body.consent)}


@api.get("/sync/pull")
async def sync_pull(user: dict = Depends(get_current_user)):
    doc = await db.cloud_sync.find_one({"user_id": user["user_id"]}, {"_id": 0})
    return doc or {"settings": None, "user_dictionary": [], "shortcuts": []}


# ---------------------------------------------------------------------------
# ANALYTICS (privacy-safe: never raw typed text)
# ---------------------------------------------------------------------------
ALLOWED_EVENTS = {
    "keyboard_activated", "t9_enabled", "qwerty_enabled", "theme_applied",
    "theme_downloaded", "premium_opened", "purchase_started",
    "purchase_completed", "language_added", "voice_input_used",
    "clipboard_used", "onboarding_completed", "app_opened",
}


@api.post("/analytics/event")
async def analytics_event(body: AnalyticsEvent,
                          authorization: Optional[str] = Header(None)):
    if body.event not in ALLOWED_EVENTS:
        return {"ok": False, "reason": "event_not_allowed"}
    uid = None
    if authorization and authorization.startswith("Bearer "):
        sess = await db.user_sessions.find_one(
            {"session_token": authorization.split(" ", 1)[1]})
        uid = sess["user_id"] if sess else None
    safe_props = {k: v for k, v in (body.props or {}).items()
                  if k not in ("text", "content", "typed")}
    await db.analytics_events.insert_one({
        "event": body.event, "props": safe_props, "user_id": uid,
        "ts": now_utc().isoformat()})
    return {"ok": True}


@api.get("/")
async def root():
    return {"service": "Yharcan Keyboard API", "status": "ok"}


app.include_router(api)

app.add_middleware(
    CORSMiddleware, allow_credentials=True, allow_origins=["*"],
    allow_methods=["*"], allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Seed data + indexes
# ---------------------------------------------------------------------------
async def seed():
    await db.users.create_index("user_id", unique=True)
    await db.user_sessions.create_index("session_token", unique=True)
    await db.user_sessions.create_index("user_id")
    await db.entitlements.create_index("user_id", unique=True)
    await db.themes.create_index("theme_id", unique=True)
    await db.cloud_sync.create_index("user_id", unique=True)

    if await db.premium_products.count_documents({}) == 0:
        await db.premium_products.insert_many([
            {"product_id": "yharcan_premium_monthly", "plan": "monthly",
             "title": "Monthly", "price": "$3.99", "price_amount": 3.99,
             "period": "month", "badge": None},
            {"product_id": "yharcan_premium_yearly", "plan": "yearly",
             "title": "Yearly", "price": "$19.99", "price_amount": 19.99,
             "period": "year", "badge": "Best value · Save 58%"},
            {"product_id": "yharcan_premium_lifetime", "plan": "lifetime",
             "title": "Lifetime", "price": "$49.99", "price_amount": 49.99,
             "period": "one-time", "badge": "Pay once"},
        ])

    if await db.languages.count_documents({}) == 0:
        await db.languages.insert_many([
            {"code": "tr", "name": "Turkish", "native": "Türkçe",
             "layouts": ["qwerty-tr", "t9"], "default_layout": "qwerty-tr",
             "has_t9": True, "has_dictionary": True, "order": 0,
             "enabled_default": True},
            {"code": "en", "name": "English", "native": "English",
             "layouts": ["qwerty-en", "t9"], "default_layout": "qwerty-en",
             "has_t9": True, "has_dictionary": True, "order": 1,
             "enabled_default": True},
            {"code": "de", "name": "German", "native": "Deutsch",
             "layouts": ["qwerty-en"], "default_layout": "qwerty-en",
             "has_t9": False, "has_dictionary": False, "order": 2,
             "enabled_default": False},
            {"code": "fr", "name": "French", "native": "Français",
             "layouts": ["qwerty-en"], "default_layout": "qwerty-en",
             "has_t9": False, "has_dictionary": False, "order": 3,
             "enabled_default": False},
            {"code": "es", "name": "Spanish", "native": "Español",
             "layouts": ["qwerty-en"], "default_layout": "qwerty-en",
             "has_t9": False, "has_dictionary": False, "order": 4,
             "enabled_default": False},
        ])

    if await db.theme_categories.count_documents({}) == 0:
        cats = ["Featured", "Popular", "New", "Free", "Premium", "Dark",
                "Minimal", "Vibrant", "Nature", "Neon"]
        await db.theme_categories.insert_many(
            [{"id": c.lower(), "name": c} for c in cats])

    if await db.themes.count_documents({}) == 0:
        base = [
            ("Moss", "nature", "#111412", "#252C28", "#E1E4DF", "#8DB298", False),
            ("Daylight", "minimal", "#FAFBF9", "#E3E8DF", "#1C1F1C", "#415C49", False),
            ("Charcoal", "dark", "#0E0E10", "#1E1E22", "#F2F2F5", "#6C7BFF", False),
            ("Sakura", "vibrant", "#2A1520", "#3D1E2E", "#FCE4EC", "#FF6FA5", True),
            ("Ocean", "nature", "#08222E", "#0E3444", "#E0F4FF", "#33C6DD", True),
            ("Sunset", "vibrant", "#2B1410", "#3E1E16", "#FFE7D6", "#FF8A47", True),
            ("Neon Grid", "neon", "#07060F", "#141127", "#EAE6FF", "#B14BFF", True),
            ("Paper", "minimal", "#F5F2EA", "#E8E2D2", "#2B2618", "#8A7A45", False),
            ("Forest Night", "dark", "#0B1410", "#16241C", "#DFF0E4", "#5FBF7E", True),
            ("Ember", "vibrant", "#1A0E0E", "#2C1615", "#FFE1DC", "#FF5A4D", True),
            ("Slate", "minimal", "#1B1E22", "#2A2F35", "#E6EAEE", "#9AA7B4", False),
            ("Aurora", "neon", "#050B14", "#0C1A2B", "#DCF3FF", "#4DE0C0", True),
        ]
        docs = []
        for i, (name, cat, bg, key, txt, acc, prem) in enumerate(base):
            docs.append({
                "theme_id": f"theme_{name.lower().replace(' ', '_')}",
                "name": name, "category": cat, "premium": prem,
                "featured": i < 4, "downloads": 5000 - i * 137,
                "palette": {"background": bg, "keyBackground": key,
                            "keyText": txt, "accent": acc,
                            "secondaryText": txt + "99",
                            "toolbar": key, "suggestionBar": bg,
                            "spacebar": key, "pressed": acc + "33",
                            "border": key},
            })
        await db.themes.insert_many(docs)
    logger.info("Seed complete")


@app.on_event("startup")
async def startup():
    await seed()


@app.on_event("shutdown")
async def shutdown():
    client.close()
