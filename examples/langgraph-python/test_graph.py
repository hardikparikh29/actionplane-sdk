from __future__ import annotations

import json
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from actionplane_client import ActionPlaneClient
from graph import InterruptSignal, governed_write_node


class MockApprovalState:
    approved = False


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
        _ = self.rfile.read(int(self.headers.get("Content-Length", "0")))
        self._send(202, {"runId": "run-lg-1", "approvalId": "app-lg-1", "status": 2, "applied": False, "executionMode": ""})

    def do_GET(self):
        if MockApprovalState.approved:
            self._send(200, {"runId": "run-lg-1", "approvalId": "app-lg-1", "status": 5, "applied": True, "executionMode": "connector-execution"})
        else:
            self._send(200, {"runId": "run-lg-1", "approvalId": "app-lg-1", "status": 2, "applied": False, "executionMode": ""})


def main():
    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        client = ActionPlaneClient(f"http://127.0.0.1:{server.server_port}", api_key="apk_test_lg")
        state = {
            "action_key": "salesforce.update-opportunity",
            "summary": "Update enterprise deal",
            "payload": {"opportunityId": "opp-lg-1", "changes": {"StageName": "Closed Won"}},
            "idempotency_key": "lg-thread-1",
        }

        # 1. First invocation interrupts on pending approval.
        def raise_interrupt(payload):
            raise InterruptSignal(payload)

        try:
            governed_write_node(state, client=client, interrupt_fn=raise_interrupt)
            raise AssertionError("Expected InterruptSignal")
        except InterruptSignal as sig:
            assert sig.value["run_id"] == "run-lg-1"
            assert sig.value["approval_id"] == "app-lg-1"

        # 2. Human approves; resume node with Command(resume={"approved": True}).
        MockApprovalState.approved = True
        resumed = governed_write_node(state, client=client, interrupt_fn=lambda _: {"approved": True})
        assert resumed["status"] == "completed"
        assert resumed["applied"] is True
        assert resumed["execution_mode"] == "connector-execution"
        print("PASS examples/langgraph-python/test_graph.py")
    finally:
        server.shutdown()


if __name__ == "__main__":
    main()
