# LangGraph (Python) + ActionPlane `interrupt()` Example

Demonstrates a LangGraph node calling `governed_action`. When ActionPlane pauses the write in `pending_approval`, the node invokes LangGraph `interrupt()` with the `run_id` and `approval_id`, then resumes via `Command(resume=...)` once approved.

- **Reference docs:** https://docs.langchain.com/oss/python/langgraph/interrupts

## Run the mocked HTTP test

```bash
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=sdks/python python3 examples/langgraph-python/test_graph.py
```
