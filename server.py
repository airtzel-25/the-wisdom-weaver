import http.server
import socketserver
import os

PORT = int(os.environ.get("PORT", 8000))  # Default to 8000 if PORT not set
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "") # Default to empty string if not set

class CustomHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/' or self.path == '/index.html':
            try:
                with open('index.html', 'r', encoding='utf-8') as f:
                    content = f.read()
                
                # Replace the placeholder with the API key
                modified_content = content.replace('__GEMINI_API_KEY__', GEMINI_API_KEY)
                
                self.send_response(200)
                self.send_header('Content-type', 'text/html')
                self.end_headers()
                self.wfile.write(modified_content.encode('utf-8'))
            except FileNotFoundError:
                self.send_error(404, 'File Not Found: index.html')
        else:
            # Serve other files normally
            return http.server.SimpleHTTPRequestHandler.do_GET(self)

with socketserver.TCPServer(("", PORT), CustomHTTPRequestHandler) as httpd:
    print(f"Serving on port {PORT}")
    httpd.serve_forever()