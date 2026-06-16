#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import http.server
import json
import os
import sys

PORT = 8000
DATA_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data.json')

# Dữ liệu mặc định ban đầu nếu chưa có file data.json
DEFAULT_DATA = {
    "settings": {
        "title": "BDPOC Workspace Dashboard",
        "wallpaper": "linear-gradient(135deg, #0f172a, #1e1b4b, #311042)",
        "searchEngine": "google",
        "pingInterval": 60000
    },
    "categories": [
        { "id": "cat-work", "name": "Công Việc", "icon": "briefcase" },
        { "id": "cat-system", "name": "Hệ Thống", "icon": "server" },
        { "id": "cat-tools", "name": "Công Cụ", "icon": "tool" },
        { "id": "cat-media", "name": "Giải Trí", "icon": "play" }
    ],
    "links": [
        {
            "id": "link-gmail",
            "name": "Gmail",
            "url": "https://mail.google.com",
            "description": "Hộp thư điện tử công việc",
            "icon": "",
            "categoryId": "cat-work",
            "pingEnabled": False
        },
        {
            "id": "link-github",
            "name": "GitHub",
            "url": "https://github.com",
            "description": "Kho lưu trữ mã nguồn dự án",
            "icon": "github",
            "categoryId": "cat-work",
            "pingEnabled": False
        },
        {
            "id": "link-drive",
            "name": "Google Drive",
            "url": "https://drive.google.com",
            "description": "Lưu trữ đám mây trực tuyến",
            "icon": "",
            "categoryId": "cat-work",
            "pingEnabled": False
        },
        {
            "id": "link-planka",
            "name": "Planka Work Board",
            "url": "http://localhost:3000",
            "description": "Quản lý công việc thời gian thực",
            "icon": "trello",
            "categoryId": "cat-system",
            "pingEnabled": True
        },
        {
            "id": "link-portainer",
            "name": "Portainer CE",
            "url": "http://localhost:9000",
            "description": "Bảng điều khiển Container Docker",
            "icon": "container",
            "categoryId": "cat-system",
            "pingEnabled": True
        },
        {
            "id": "link-speedtest",
            "name": "Speedtest",
            "url": "https://www.speedtest.net",
            "description": "Kiểm tra băng thông mạng internet",
            "icon": "gauge",
            "categoryId": "cat-tools",
            "pingEnabled": False
        },
        {
            "id": "link-youtube",
            "name": "YouTube",
            "url": "https://youtube.com",
            "description": "Mạng xã hội chia sẻ video",
            "icon": "youtube",
            "categoryId": "cat-media",
            "pingEnabled": False
        }
    ]
}

class DashboardHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Vô hiệu hóa caching để client luôn nhận được dữ liệu mới nhất
        if self.path.startswith('/api/'):
            self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
            self.send_header('Pragma', 'no-cache')
            self.send_header('Expires', '0')
        super().end_headers()

    def do_GET(self):
        if self.path == '/api/data':
            # Phản hồi yêu cầu lấy dữ liệu cấu hình
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.end_headers()
            
            data = DEFAULT_DATA
            if os.path.exists(DATA_FILE):
                try:
                    with open(DATA_FILE, 'r', encoding='utf-8') as f:
                        data = json.load(f)
                except Exception as e:
                    print(f"Error reading {DATA_FILE}: {e}", file=sys.stderr)
            else:
                # Nếu file chưa tồn tại thì ghi dữ liệu mặc định ban đầu
                try:
                    with open(DATA_FILE, 'w', encoding='utf-8') as f:
                        json.dump(data, f, indent=2, ensure_ascii=False)
                except Exception as e:
                    print(f"Error creating default {DATA_FILE}: {e}", file=sys.stderr)
            
            # Gửi dữ liệu dưới dạng JSON
            self.wfile.write(json.dumps(data, ensure_ascii=False).encode('utf-8'))
        else:
            # Phục vụ các file tĩnh khác (HTML, CSS, JS)
            super().do_GET()

    def do_POST(self):
        if self.path == '/api/save':
            # Phản hồi yêu cầu lưu dữ liệu cấu hình
            try:
                content_length = int(self.headers.get('Content-Length', 0))
                post_data = self.rfile.read(content_length)
                
                data = json.loads(post_data.decode('utf-8'))
                
                # Xác thực dữ liệu cơ bản
                if all(k in data for k in ('settings', 'categories', 'links')):
                    with open(DATA_FILE, 'w', encoding='utf-8') as f:
                        json.dump(data, f, indent=2, ensure_ascii=False)
                    
                    self.send_response(200)
                    self.send_header('Content-Type', 'application/json; charset=utf-8')
                    self.end_headers()
                    self.wfile.write(json.dumps({"success": True}, ensure_ascii=False).encode('utf-8'))
                else:
                    self.send_response(400)
                    self.send_header('Content-Type', 'application/json; charset=utf-8')
                    self.end_headers()
                    self.wfile.write(json.dumps({"success": False, "error": "Định dạng dữ liệu không hợp lệ."}, ensure_ascii=False).encode('utf-8'))
            except Exception as e:
                print(f"Error saving data: {e}", file=sys.stderr)
                self.send_response(500)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.end_headers()
                self.wfile.write(json.dumps({"success": False, "error": str(e)}, ensure_ascii=False).encode('utf-8'))
        else:
            self.send_response(404)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.end_headers()
            self.wfile.write(json.dumps({"success": False, "error": "API Endpoint không tồn tại."}, ensure_ascii=False).encode('utf-8'))

if __name__ == '__main__':
    # Đảm bảo server chạy đúng thư mục chứa file server.py
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    server_address = ('', PORT)
    httpd = http.server.HTTPServer(server_address, DashboardHandler)
    print(f"BDPOC Landpage Server đang chạy tại cổng {PORT}...")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nĐang dừng server...")
        httpd.server_close()
        sys.exit(0)
