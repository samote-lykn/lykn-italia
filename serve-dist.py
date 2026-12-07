# Anteprima locale della cartella dist, come la pubblica GitHub Pages:
#  - il sito sta sotto lo stesso percorso di GitHub (base in site.config.mjs, es. /lykn-italia/);
#    l'indirizzo principale "/" porta lì
#  - per gli indirizzi che non esistono risponde 404 con la pagina dist/404.html
# Uso: python3 serve-dist.py [porta] [cartella]   (cartella predefinita: dist)
import http.server
import os
import re
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(ROOT, sys.argv[2] if len(sys.argv) > 2 else "dist")

# base letta da site.config.mjs (es. "/lykn-italia/"), senza "/" finale
with open(os.path.join(ROOT, "site.config.mjs"), encoding="utf-8") as f:
    m = re.search(r'^\s*base:\s*"([^"]*)"', f.read(), re.M)
BASE = (m.group(1) if m else "/").rstrip("/")


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIST, **kwargs)

    def do_GET(self):
        if BASE and self.path in ("/", ""):
            self.send_response(302)
            self.send_header("Location", BASE + "/")
            self.end_headers()
            return
        if BASE:
            if self.path == BASE or self.path.startswith(BASE + "/") or self.path.startswith(BASE + "?"):
                self.path = self.path[len(BASE):] or "/"
            else:
                return self.send_error(404)
        super().do_GET()

    def do_HEAD(self):
        self.do_GET()

    def send_error(self, code, message=None, explain=None):
        page = os.path.join(DIST, "404.html")
        if code == 404 and os.path.exists(page):
            with open(page, "rb") as f:
                body = f.read()
            self.send_response(404)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(body)
            return
        super().send_error(code, message, explain)


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    http.server.ThreadingHTTPServer(("", port), Handler).serve_forever()
