"""Local preview of the concepts, without browser caching: python3 design/calle/serve.py"""
import functools, http.server, pathlib
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', 4321), functools.partial(H, directory=str(pathlib.Path(__file__).parent))).serve_forever()
