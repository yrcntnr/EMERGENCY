"""Backend API tests for Yharcan Keyboard.

Run: cd /app && python -m pytest tests/test_backend.py -q
Hits the locally running FastAPI server (supervisor) on :8001.
"""
import requests

BASE = "http://localhost:8001/api"


def guest_token():
    r = requests.post(f"{BASE}/auth/guest", json={})
    assert r.status_code == 200
    return r.json()["session_token"]


def auth(tok):
    return {"Authorization": f"Bearer {tok}"}


def test_root():
    assert requests.get(f"{BASE}/").json()["status"] == "ok"


def test_languages_seeded():
    langs = requests.get(f"{BASE}/languages").json()
    codes = {l["code"] for l in langs}
    assert {"tr", "en"}.issubset(codes)
    tr = next(l for l in langs if l["code"] == "tr")
    assert tr["has_t9"] and tr["has_dictionary"]


def test_themes_and_categories():
    cats = requests.get(f"{BASE}/themes/categories").json()
    assert any(c["id"] == "featured" for c in cats)
    themes = requests.get(f"{BASE}/themes").json()
    assert len(themes) >= 10
    featured = requests.get(f"{BASE}/themes?category=featured").json()
    assert all(t["featured"] for t in featured)
    assert any(t["premium"] for t in themes)


def test_premium_products():
    prods = requests.get(f"{BASE}/premium/products").json()
    plans = {p["plan"] for p in prods}
    assert {"monthly", "yearly", "lifetime"}.issubset(plans)


def test_guest_starts_free():
    tok = guest_token()
    me = requests.get(f"{BASE}/auth/me", headers=auth(tok)).json()
    assert me["user"]["is_guest"] is True
    assert me["entitlement"]["tier"] == "free"
    assert me["entitlement"]["active"] is False


def test_purchase_and_entitlement_and_cancel():
    tok = guest_token()
    # server grants premium only after a purchase (never client-trusted)
    r = requests.post(f"{BASE}/premium/purchase", headers=auth(tok),
                      json={"product_id": "yharcan_premium_yearly", "simulation": True})
    assert r.status_code == 200
    ent = r.json()["entitlement"]
    assert ent["tier"] == "premium" and ent["active"] and ent["ad_free"]
    assert ent["source"] == "simulation"
    # restore should find the purchase
    rest = requests.post(f"{BASE}/premium/restore", headers=auth(tok)).json()
    assert rest["restored"] is True
    # cancel reverts to free
    c = requests.post(f"{BASE}/premium/cancel", headers=auth(tok)).json()
    assert c["entitlement"]["tier"] == "free"


def test_unknown_product_rejected():
    tok = guest_token()
    r = requests.post(f"{BASE}/premium/purchase", headers=auth(tok),
                      json={"product_id": "nope", "simulation": True})
    assert r.status_code == 404


def test_auth_required():
    assert requests.get(f"{BASE}/auth/me").status_code == 401
    assert requests.get(f"{BASE}/premium/entitlement").status_code == 401


def test_sync_dictionary_requires_consent():
    tok = guest_token()
    # without consent, dictionary is NOT stored (privacy)
    r = requests.post(f"{BASE}/sync/push", headers=auth(tok),
                      json={"user_dictionary": [{"word": "test", "lang": "tr"}], "consent": False})
    assert r.json()["dictionary_stored"] is False
    # with consent it is stored
    r2 = requests.post(f"{BASE}/sync/push", headers=auth(tok),
                       json={"user_dictionary": [{"word": "test", "lang": "tr"}], "consent": True})
    assert r2.json()["dictionary_stored"] is True


def test_analytics_blocks_unknown_and_text():
    tok = guest_token()
    bad = requests.post(f"{BASE}/analytics/event", headers=auth(tok),
                        json={"event": "raw_keystrokes", "props": {"text": "secret"}})
    assert bad.json()["ok"] is False
    good = requests.post(f"{BASE}/analytics/event", headers=auth(tok),
                         json={"event": "theme_applied", "props": {"text": "x", "id": "moss"}})
    assert good.json()["ok"] is True
