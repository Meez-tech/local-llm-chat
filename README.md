# local-llm-chat

> A privacy-first AI chat that runs **entirely on your machine** — a local GGUF model via [`node-llama-cpp`](https://github.com/withcatai/node-llama-cpp) (llama.cpp / ggml). No cloud, no API keys, no data leaving your device.

Most "AI chat" tutorials send every message to someone else's server. This one doesn't. The model weights live on your disk and inference runs on your own CPU/GPU — the same approach behind on-device AI platforms. It's ~50 lines of readable TypeScript so you can see exactly how local inference works.

```
  Loading model — 100% local, nothing leaves this device...
  Ready. Type a message — 'exit' to quit.

you › explain what ggml is in one sentence
ai  › ggml is a lightweight C/C++ tensor library that runs machine-learning
      models efficiently on ordinary CPUs and GPUs, which is what makes
      small, quantized models practical to run locally.

you › exit

  Done. This conversation never touched a server.
```

## Why local inference?

- **Privacy** — prompts and outputs never leave the machine. Good for sensitive data, regulated industries, or just peace of mind.
- **No keys, no bills** — no API account, no per-token cost.
- **Offline** — works on a plane, in an air-gapped network, anywhere.

The trade-off is that you run smaller, quantized models than a hosted frontier model — but for many tasks they're more than enough.

## Quickstart

```bash
git clone https://github.com/Meez-tech/local-llm-chat.git
cd local-llm-chat
npm install
npm start -- ./models/your-model.gguf
```

That's it — no `.env`, no account.

### Get a model

You need one **GGUF** file. A small quantized model is the easiest start (a few hundred MB):

1. Browse GGUF models on [Hugging Face](https://huggingface.co/models?library=gguf) (e.g. a 1–3B instruct model, `Q4_K_M` quantization is a good balance).
2. Download the `.gguf` file into a `models/` folder in this repo.
3. Point the app at it:

```bash
npm start -- ./models/Llama-3.2-1B-Instruct-Q4_K_M.gguf
# or
MODEL_PATH=./models/Llama-3.2-1B-Instruct-Q4_K_M.gguf npm start
```

## How it works

The entire flow is in [`src/index.ts`](src/index.ts):

1. **`getLlama()`** boots the bundled llama.cpp binary (`node-llama-cpp` ships prebuilt binaries, with CUDA/Metal acceleration auto-detected).
2. **`loadModel()`** memory-maps the GGUF weights from disk.
3. **`createContext()` + `LlamaChatSession`** create a conversation that keeps track of history and applies the model's chat template.
4. **`session.prompt(message, { onTextChunk })`** streams tokens back as they're generated — the same token-by-token feel as a hosted API, running locally.

No network calls appear anywhere in the source. That's the point.

## Project structure

```
local-llm-chat/
├── src/index.ts     # the whole app — a streaming, on-device chat loop
├── package.json
├── tsconfig.json
└── README.md
```

## License

MIT © Ahmed Mohsen
