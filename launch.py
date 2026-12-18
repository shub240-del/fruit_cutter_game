import http.server, pathlib, webbrowser, threading
game = pathlib.Path(__file__).with_name("AirSlice-Webcam.html").read_bytes()
class Game(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        if self.headers.get('Host') != self.server.address or self.path not in ('/', '/AirSlice.html'):
            return self.send_error(404)
        self.send_response(200)
        self.send_header('Content-Type','text/html; charset=utf-8')
        self.send_header('Content-Length',str(len(game)))
        self.send_header('Permissions-Policy','camera=(self), microphone=()')
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Frame-Options','DENY')
        self.end_headers()
        self.wfile.write(game)
def serve():
    try:
        server = http.server.ThreadingHTTPServer(('127.0.0.1',4173),Game)
    except OSError:
        server = http.server.ThreadingHTTPServer(('127.0.0.1',0),Game)
    with server:
        server.address = '127.0.0.1:%d' % server.server_port
        url = 'http://' + server.address + '/AirSlice.html'
        print('AirSlice is running at',url,flush=True)
        print('Keep this window open. Close the game tab to stop your camera. Press Ctrl+C here to stop the server.',flush=True)
        threading.Thread(target=webbrowser.open,args=(url,),daemon=True).start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
if __name__ == '__main__':
    serve()
