# OpenAI Agents SDK (Python) + ActionPlane Example

Demonstrates wrapping a `@function_tool` in the OpenAI Agents SDK so every write action is submitted and polled through ActionPlane's `governed_action` helper.

- **Reference docs:** https://openai.github.io/openai-agents-python/tools/

## Run the mocked HTTP test

```bash
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=sdks/python python3 examples/openai-agents-python/test_tool.py
```
