"""Serve only this folder on this computer. Close the terminal to stop."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
import os, webbrowser
os.chdir(Path(__file__).resolve().parent)
with ThreadingHTTPServer(('127.0.0.1',8000),SimpleHTTPRequestHandler) as server:
    url='http://127.0.0.1:8000/editor.html'
    print('Main version editor',url)
    webbrowser.open(url)
    server.serve_forever()
