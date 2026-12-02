# Local dev server (npm run dev): like `python3 -m http.server`, but tells the browser never to cache,
# so every reload gets the newest files.
import http.server

class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

print('Open http://localhost:8000')
http.server.ThreadingHTTPServer(('', 8000), NoCache).serve_forever()
