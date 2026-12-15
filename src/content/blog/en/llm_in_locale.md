---
title: 'Running LLMs Locally Without a Data Center: Quantization, Memory, and Open-Weight Runtimes'
pubDate: 2026-12-15
tags: ['open-source', 'edge-ai', 'infrastructure', 'llm']
description: 'From memory bandwidth theory and KV cache math to reproducible benchmarks: everything you need to run open-weight models on local hardware.'
---

In our [previous article](/en/blog/valutare-un-llm/), we explored how to evaluate an LLM beyond public leaderboards. For developers, applied researchers, and engineers designing production systems, however, the next question comes up almost immediately: **can we run these models on local or edge hardware while maintaining full control over costs, latency, and data privacy?**

Until recently, running genuinely useful language models required server nodes packed with tens of thousands of dollars' worth of GPUs. Today, thanks to the maturity of *open-weight* releases (such as the Llama, Qwen, Mistral, and Gemma families) and advanced compression techniques, you can achieve impressive performance on a single consumer GPU, an Apple Silicon laptop, or even edge devices—provided you master inference architecture and its real bottlenecks.

---

## 1. Anatomy of Inference: Prefill vs. Decode

To properly size local hardware, you need to distinguish between the two phases in which an autoregressive Transformer model operates:

1. **Prefill (prompt processing):** The model processes all input tokens in parallel. This phase is **compute-bound** (limited by raw compute power, measured in TFLOPS). The faster the GPU is at matrix multiplication, the lower the **TTFT** (*Time To First Token*)—the wait time before the first word of the response appears.
2. **Decode (response generation):** The model generates one token at a time sequentially. At every single step, to produce just one token, the hardware must read all model weights and the conversation state from memory. This phase is almost always **memory-bandwidth bound** (limited by memory bandwidth, measured in GB/s).

> **Why hardware architecture matters more than GPU age:** A graphics card with a wide memory bus like an RTX 3090 (936 GB/s) or an Apple Silicon M3/M4 Max chip (400–546 GB/s of unified bandwidth) often generates text significantly faster than newer cards constrained by a 128-bit or 192-bit bus.

---

## 2. Quantization and the GGUF Format: What Happens to the Weights

**Quantization** reduces the numerical precision of a model's parameters, stepping down from standard 16-bit (`FP16` or `BF16`) to 8, 4, or even 3 bits. This drastically cuts VRAM usage and allows weights to move much faster to the compute cores.

In the local ecosystem, the de facto standard format is **GGUF** (introduced by `llama.cpp`), which bundles weights, vocabulary, and metadata into a single file supported by runtimes such as Ollama, LM Studio, Jan, and `llama-server`.

### Key Labels to Know (`Q4_K_M`, `Q5_K_M`, `Q8_0`)
Not all 4-bit methods are created equal. Naive quantization applies the same scaling factor across all weights, heavily degrading the most sensitive layers (such as attention projections or the final output layer). **K-quant** formats (e.g., `Q4_K_M`) solve this by using **mixed-precision quantization**: they assign 6 bits to critical tensors and 4 bits to the rest.

| Format | Bits per Weight (Avg) | VRAM Reduction vs. FP16 | Quality Impact | When to Choose It |
| :--- | :--- | :--- | :--- | :--- |
| **FP16 / BF16** | 16.0 bpw | — | None (baseline) | Only if you have abundant VRAM or are fine-tuning |
| **Q8_0** | ~8.5 bpw | ~45% | Negligible (&lt;0.1% perplexity) | When you want maximum fidelity without paying the 16-bit cost |
| **Q5_K_M** | ~5.7 bpw | ~63% | Minimal | Great sweet spot for reasoning and code generation |
| **Q4_K_M** | ~4.8 bpw | ~69% | Very low | **Recommended standard**: best balance between speed and quality |
| **IQ3_XXS** | ~3.1 bpw | ~80% | Noticeable on complex tasks | Only to squeeze large models (e.g., 32B/70B) into tight VRAM |

### Memory Requirements by Model Size

| Model Size | FP16 (16-bit) | Q8_0 (8-bit) | Q4_K_M (4-bit) | Typical Recommended Hardware |
| :--- | :--- | :--- | :--- | :--- |
| **3B parameters** | ~6.0 GB | ~3.5 GB | ~2.2 GB | Standard laptop, entry-level GPU (6–8 GB), Raspberry Pi 5 (8 GB) |
| **7B – 8B parameters** | ~16.0 GB | ~8.5 GB | ~5.0 GB | Consumer GPU (RTX 3060/4060 8–12 GB) or Apple Silicon Mac (16 GB RAM) |
| **14B parameters** | ~28.0 GB | ~15.0 GB | ~9.0 GB | 12–16 GB GPU (RTX 4070 Ti / 4080) or Mac with 24–32 GB RAM |
| **32B – 34B parameters** | ~64.0 GB | ~35.0 GB | ~20.0 GB | 24 GB GPU (RTX 3090/4090) or Mac Studio / MacBook Pro (36–64 GB RAM) |
| **70B parameters** | ~140.0 GB | ~75.0 GB | ~40.0 GB | Multi-GPU (e.g., 2× RTX 3090) or Mac Studio with 64–96 GB unified memory |

---

## 3. The Hidden Cost: KV Cache and Context Windows

One of the most common mistakes when sizing a local system is accounting only for the GGUF file size. During inference, the model must keep the **Key** and **Value** vectors of all preceding tokens in memory so it doesn't have to recompute them at every step: this structure is the **KV Cache**.

KV cache memory usage grows **linearly** with context length ($L$) and batch size ($B$):

$$\text{KV Memory (bytes)} = 2 \times n_{\text{layers}} \times n_{\text{kv\_heads}} \times d_{\text{head}} \times L \times B \times \text{bytes\_per\_element}$$

In practical terms, on an 8B–14B model using **Grouped-Query Attention (GQA)**, expanding the context window from `4,096` to `32,768` tokens can require **2 to 6 GB of additional VRAM**. If video memory fills up, the runtime spills layers over to system RAM (*CPU offloading*), causing generation speed to plummet from 50 tokens/s down to 4–5 tokens/s.

### Two Essential Optimizations to Enable
* **FlashAttention (`-fa`):** Reduces temporary memory overhead during attention computation and noticeably speeds up the *prefill* phase on long prompts.
* **KV Cache Quantization (`q8_0`):** Many runtimes allow quantizing the KV cache to 8 bits as well, cutting the memory footprint of long contexts in half with virtually imperceptible quality loss.

---

## 4. Choosing the Right Runtime

There is no single inference engine for every scenario: the right choice depends on your workload (single-user development on a laptop vs. multi-user service on a server).

| Runtime | Strengths | Main Limitations | Best For |
| :--- | :--- | :--- | :--- |
| **llama.cpp** | Maximum portability (CUDA, Metal, Vulkan, CPU), granular flag control, lightweight | Less optimized for high concurrent traffic | Local development, CLI, direct C++/Python integration, Edge AI |
| **Ollama** | Effortless installation, automatic model management, OpenAI-compatible API | Less flexibility for low-level tuning parameters | Rapid prototyping on desktops and laptops |
| **vLLM / SGLang** | *PagedAttention*, *continuous batching*, massive throughput across dozens of parallel requests | Requires dedicated NVIDIA/AMD GPUs and Linux; poorly suited for macOS | Enterprise servers, multi-user internal APIs in production |
| **MLX (Apple)** | Natively leverages Apple Silicon's unified memory architecture | Exclusive to the macOS ecosystem | Developers on M-series MacBook Pros or Mac Studios |

---

## 5. Hands-On Lab: Starting the Server and Measuring Real Metrics

To seriously evaluate a local model, opening a chat window and asking *"Hi, how are you?"* isn't enough. You need to expose a standard endpoint and measure three key indicators:
1. **TTFT (*Time To First Token*):** Perceived responsiveness for the end user.
2. **ITL (*Inter-Token Latency*) / Throughput:** Generation speed in tokens per second (`tok/s`).
3. **Schema adherence:** The quantized model's ability to output structured data (e.g., valid JSON) without syntax errors.

### Step 1: Start the Server with `llama.cpp`
Launch `llama-server` by offloading all layers to the GPU (`--n-gpu-layers 99`), enabling FlashAttention (`--flash-attn`), and quantizing the KV cache to 8-bit to save VRAM:

```bash
llama-server \
  -m ./model-8b-instruct-Q4_K_M.gguf \
  --ctx-size 16384 \
  --n-gpu-layers 99 \
  --flash-attn \
  --cache-type-k q8_0 \
  --cache-type-v q8_0 \
  --port 8080
```

### Step 2: Python Script for Streaming Benchmarks (TTFT + tok/s)
Using streaming (`stream=True`), we can separate the time spent processing the prompt from pure generation throughput:

```python
import json
import time
import requests

URL = "http://localhost:8080/v1/chat/completions"

def benchmark_local_llm(prompt: str, max_tokens: int = 300):
    payload = {
        "model": "local-model",
        "messages": [
            {"role": "system", "content": "You are a precise technical assistant. Answer in English."},
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.1,
        "max_tokens": max_tokens,
        "stream": True
    }

    t_start = time.perf_counter()
    t_first_token = None
    token_chunks = 0

    with requests.post(URL, json=payload, stream=True) as response:
        response.raise_for_status()
        for line in response.iter_lines():
            if not line:
                continue
            decoded = line.decode("utf-8")
            if decoded.startswith("data: ") and decoded != "data: [DONE]":
                data = json.loads(decoded[6:])
                delta = data["choices"][0]["delta"].get("content", "")
                if delta:
                    if t_first_token is None:
                        t_first_token = time.perf_counter()
                    token_chunks += 1

    t_end = time.perf_counter()
    ttft = (t_first_token - t_start) if t_first_token else 0.0
    gen_time = (t_end - t_first_token) if t_first_token else 0.0
    tps = token_chunks / gen_time if gen_time > 0 else 0.0

    print(f"TTFT (first-token latency): {ttft * 1000:.0f} ms")
    print(f"Chunks generated: {token_chunks} in {gen_time:.2f}s")
    print(f"Generation speed: {tps:.1f} tok/s")

if __name__ == "__main__":
    test_prompt = (
        "Explain in 5 bullet points why LLM inference is memory-bandwidth bound "
        "and how quantization mitigates this bottleneck."
    )
    benchmark_local_llm(test_prompt)
```

### How to Interpret the Results
* **Above 40 tok/s:** Faster than human reading speed; ideal for interactive interfaces, IDE assistants, and multi-step agents.
* **15 – 35 tok/s:** Smooth performance for chat, document summarization, and local RAG pipelines.
* **Below 10 tok/s:** Usable for asynchronous processing or overnight batch jobs, but frustrating for interactive use.

---

## 6. When Local Makes Sense—and When to Stay in the Cloud

Bringing inference in-house isn't an ideological dogma; it's an architectural trade-off. Before buying hardware or maintaining infrastructure, weigh these four criteria:

* **Privacy and regulatory compliance:** If you handle medical records, legal filings, financial data, or proprietary source code, *on-premise* execution eliminates third-party data transmission at the root.
* **Economies of scale (TCO):** Local hardware carries a fixed cost (CapEx + electricity). If your application processes millions of tokens daily with steady traffic, a dedicated workstation pays for itself within months. If traffic is sporadic or spiky, *pay-per-token* APIs remain unbeatable.
* **Resilience and offline environments:** Factories, labs, vessels, field devices, or *air-gapped* systems cannot rely on connectivity to an external data center.
* **Cognitive complexity:** For structured extraction, classification, technical translation, RAG over internal knowledge bases, and code completion, open-weight models between **8B and 32B** cover over 80% of real-world needs today. For deep abstract reasoning or context windows spanning hundreds of thousands of tokens, cloud *frontier* models still retain a clear edge.

---

## 7. Pre-Release Operational Checklist

Before calling your local LLM stack production-ready, verify these five points:

1. **Memory safety margin:** Always leave **15–20% of VRAM/RAM free** for the operating system, graphics drivers, and unexpected KV cache spikes.
2. **Conservative baseline:** Start with an **8B or 14B** model quantized to **Q4_K_M**; move up to **32B** or **Q5_K_M** only if evaluations reveal errors on your specific tasks.
3. **Full-context testing:** Don't benchmark speed with 50-word prompts alone; simulate the actual length of your RAG documents (e.g., 8,000 or 16,000 tokens) to ensure you don't trigger system RAM swapping.
4. **Constrained-output validation:** Run at least 20 *structured output* tests (JSON schemas, function calling, entity extraction) comparing the quantized version against its 16-bit counterpart.
5. **Client abstraction:** Always target OpenAI-compatible endpoints (`/v1/chat/completions`), allowing you to switch between local and cloud (or swap models) by changing a single configuration line.