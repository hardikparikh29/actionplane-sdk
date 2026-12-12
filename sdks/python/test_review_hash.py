import http.server
import json
import threading
from actionplane_client import ActionPlaneClient

captured = []


class Handler(http.server.BaseHTTPRequestHandler):
    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0"))
        body = json.loads(self.rfile.read(length).decode("utf-8"))
        captured.append({"path": self.path, "body": body})
        resp = json.dumps({
            "runId": "run-1",
            "approvalId": "appr-1",
            "payloadSha256": body.get("expectedPayloadSha256"),
            "approvalStatus": "Approved",
            "runStatus": "Queued",
        }).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(resp)))
        self.end_headers()
        self.wfile.write(resp)

    def log_message(self, format, *args):
        pass


server = http.server.HTTPServer(("127.0.0.1", 0), Handler)
port = server.server_address[1]
thread = threading.Thread(target=server.serve_forever, daemon=True)
thread.start()

try:
    client = ActionPlaneClient(f"http://127.0.0.1:{port}", api_key="test-key")
    res = client.approve_action_request("run-1", {"note": "LGTM"}, payload_sha256="abc123")
    assert res["payloadSha256"] == "abc123"
    assert captured[0]["body"]["expectedPayloadSha256"] == "abc123"
    assert captured[0]["body"]["payloadSha256"] == "abc123"

    client.reject_action_request("run-1", {"note": "No", "payloadSha256": "def456"})
    assert captured[1]["body"]["expectedPayloadSha256"] == "def456"
    assert captured[1]["body"]["payloadSha256"] == "def456"
    print("PASS sdks/python/test_review_hash.py")
finally:
    server.shutdown()
