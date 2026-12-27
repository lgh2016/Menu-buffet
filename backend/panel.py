import os
import secrets
from datetime import datetime, timezone, timedelta

import bcrypt
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, Field
from pymongo import ReturnDocument
from starlette.concurrency import run_in_threadpool

from panel_keys import credentials, digest


class Login(BaseModel):
    user: str = Field(min_length=1, max_length=100)
    password: str = Field(min_length=1, max_length=256)


def setup_panel(app, db):
    path_hash = os.getenv("PANEL_HASH", "")
    users = os.getenv("PANEL_USERS", "").split()
    version = digest(path_hash + "|".join(users))
    lifetime = 4 * 3600
    secure = os.getenv("PANEL_LOCAL_HTTP") != "1"
    cookie_path = os.getenv("PANEL_COOKIE_PATH", "/")
    cookie = "__Host-panel" if secure else "local_panel"
    if secure and cookie_path != "/":
        cookie = "__Secure-panel-preview"

    @app.on_event("startup")
    async def indexes():
        await db.panel_sessions.create_index("expires", expireAfterSeconds=0)
        await db.panel_attempts.create_index("expires", expireAfterSeconds=0)

    def check_path(request: Request, response: Response):
        response.headers["Cache-Control"] = "no-store"
        key = request.headers.get("X-Panel", "")
        if not users or not key or not secrets.compare_digest(digest(key), path_hash):
            raise HTTPException(404)

    auth = APIRouter(prefix="/api/session", dependencies=[Depends(check_path)])

    async def current(request: Request):
        return await db.panel_sessions.find_one({
            "_id": digest(request.cookies.get(cookie, "")), "version": version,
            "expires": {"$gt": datetime.now(timezone.utc)},
        })

    async def require_session(request: Request):
        if not await current(request):
            raise HTTPException(401)

    @auth.get("")
    async def status(request: Request):
        return {"authenticated": bool(await current(request))}

    @auth.post("")
    async def login(data: Login, request: Request, response: Response):
        now = datetime.now(timezone.utc)
        bucket = f"{request.client.host}:{int(now.timestamp()) // 900}"
        attempts = await db.panel_attempts.find_one_and_update(
            {"_id": bucket}, {"$inc": {"count": 1},
                              "$setOnInsert": {"expires": now + timedelta(minutes=16)}},
            upsert=True, return_document=ReturnDocument.AFTER)
        if attempts["count"] > 8:
            raise HTTPException(429, "Espera 15 minutos antes de volver a intentar")
        pair = credentials(data.user, data.password)
        if not await run_in_threadpool(lambda: any(bcrypt.checkpw(pair, h.encode()) for h in users)):
            raise HTTPException(401, "Usuario o contraseña incorrectos")
        await db.panel_attempts.delete_one({"_id": bucket})
        token = secrets.token_urlsafe(32)
        await db.panel_sessions.insert_one({
            "_id": digest(token), "version": version,
            "expires": now + timedelta(seconds=lifetime),
        })
        response.set_cookie(cookie, token, path=cookie_path, max_age=lifetime, httponly=True,
                            secure=secure, samesite="strict")
        return {"authenticated": True}

    @auth.delete("")
    async def logout(request: Request, response: Response):
        await db.panel_sessions.delete_one({"_id": digest(request.cookies.get(cookie, ""))})
        response.delete_cookie(cookie, path=cookie_path, secure=secure, httponly=True, samesite="strict")
        return {"authenticated": False}

    app.include_router(auth)
    return APIRouter(prefix="/api", dependencies=[Depends(check_path), Depends(require_session)])
