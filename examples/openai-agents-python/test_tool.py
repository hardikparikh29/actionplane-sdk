from __future__ import annotations

import json
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from actionplane_client import ActionFailedError, ActionPlaneClient, ActionRejectedError
from tool import build_close_ticket_tool


class MockState:
    scenario = "poll-complete"
    polls = 0


class Handler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        return

    def _send(self, code: int, body: dict):
        raw = json.dumps(body).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0"))
        _ = self.rfile.read(length)
        MockState.polls = 0
        if MockState.scenario == "rejected":
            self._send(200, {"runId": "run-r", "status": "Rejected", "applied": False, "executionMode": "not-applied"})
        elif MockState.scenario == "failed":
            self._send(200, {"runId": "run-f", "status": "Failed", "applied": False, "executionMode": "not-applied"})
        else:
            self._send(202, {"runId": "run-py-1", "approvalId": "app-py-1", "status": 2, "applied": False, "executionMode": ""})

    def do_GET(self):
        MockState.polls += 1
        if MockState.scenario == "poll-complete" and MockState.polls >= 2:
            self._send(200, {"runId": "run-py-1", "approvalId": "app-py-1", "status": 5, "applied": True, "executionMode": "connector-execution"})
        else:
            self._send(200, {"runId": "run-py-1", "approvalId": "app-py-1", "status": 2, "applied": False, "executionMode": ""})


def main():
    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        client = ActionPlaneClient(f"http://127.0.0.1:{server.server_port}", api_key="apk_test_py")
        close_ticket = build_close_ticket_tool(client, timeout_ms=1000, poll_ms=15)

        MockState.scenario = "poll-complete"
        res = close_ticket("INC-100", "Customer confirmed fix")
        assert res.status == "completed" and res.applied is True and res.execution_mode == "connector-execution"

        MockState.scenario = "timeout"
        short_tool = build_close_ticket_tool(client, timeout_ms=40, poll_ms=15)
        pending = short_tool("INC-101", "Waiting on approval")
        assert pending.status == "pending_approval" and pending.approval_id == "app-py-1"

        MockState.scenario = "rejected"
        try:
            close_ticket("INC-102", "Denied")
            raise AssertionError("Expected ActionRejectedError")
        except ActionRejectedError:
            pass

        MockState.scenario = "failed"
        try:
            close_ticket("INC-103", "Missing connector")
            raise AssertionError("Expected ActionFailedError")
        except ActionFailedError:
            pass

        print("PASS examples/openai-agents-python/test_tool.py")
    finally:
        server.shutdown()


if __name__ == "__main__":
    main()
