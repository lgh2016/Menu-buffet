"""Loopback preview. The original export stays untouched."""
import json
import os
from pathlib import Path
from unittest.mock import patch

from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from mongomock_motor import AsyncMongoMockClient

root = Path(__file__).resolve().parents[1]
local = root / ".local"
build = root / "frontend/build"
saved = local / "preview.json"
os.environ.update(MONGO_URL="mongodb://localhost", DB_NAME="preview", PANEL_LOCAL_HTTP="1")
with patch("motor.motor_asyncio.AsyncIOMotorClient", AsyncMongoMockClient):
    from server import app, db


@app.on_event("startup")
async def restore():
    source = saved if saved.exists() else local / "menu.json"
    data = json.loads(source.read_text(encoding="utf-8-sig"))
    for name in ("buffets", "drinks"):
        await db[name].delete_many({})
        await db[name].insert_many(data[name])


@app.middleware("http")
async def persist(request, next_handler):
    response = await next_handler(request)
    if request.method in {"POST", "PUT"} and response.status_code < 300 and request.url.path.startswith(("/api/buffets", "/api/drinks")):
        data = {name: await db[name].find().to_list(None) for name in ("buffets", "drinks")}
        tmp = saved.with_suffix(".tmp")
        tmp.write_text(json.dumps(data), encoding="utf8")
        tmp.replace(saved)
    return response


app.mount("/images", StaticFiles(directory=build / "images", check_dir=False))
app.mount("/static", StaticFiles(directory=build / "static", check_dir=False))


@app.get("/")
@app.get("/{key}")
@app.get("/{key}/bebidas")
@app.get("/{key}/editar/{item}")
async def page():
    return FileResponse(build / "index.html", headers={"Cache-Control": "no-store"})


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8765, access_log=False)
