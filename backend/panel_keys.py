"""Run privately to generate a panel path and a verifier for backend/.env."""
import hashlib
import secrets

import bcrypt


def digest(value):
    return hashlib.sha256(value.encode()).hexdigest()


def credentials(user, password):
    return digest(f"{len(user)}:{user}{password}").encode()


if __name__ == "__main__":
    user = "menu-" + secrets.token_hex(5)
    password = secrets.token_urlsafe(21)
    route = secrets.token_hex(20)
    verifier = bcrypt.hashpw(credentials(user, password), bcrypt.gensalt(12)).decode()
    print(f"Ruta /{route}\nUsuario {user}\nClave {password}")
    print(f"PANEL_HASH={digest(route)}\nPANEL_USERS={verifier}")
