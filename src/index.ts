import { getLlama, LlamaChatSession } from "node-llama-cpp";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { resolve } from "node:path";
import { existsSync } from "node:fs";

/**
 * local-llm-chat — a fully on-device chat loop.
 *
 * Everything below runs locally: the model weights are loaded from a GGUF file
 * on disk and inference happens on your CPU/GPU via llama.cpp. There is no
 * network call anywhere in this file — that's the whole point.
 */

const modelPath = process.argv[2] ?? process.env.MODEL_PATH;

if (!modelPath) {
  console.error(`
  No model provided.

  Usage:   npm start -- ./models/your-model.gguf
  Or set:  MODEL_PATH=./models/your-model.gguf npm start

  Don't have a model yet? Grab a small GGUF (a few hundred MB) — see the
  "Get a model" section in the README.
`);
  process.exit(1);
}

const resolved = resolve(modelPath);
if (!existsSync(resolved)) {
  console.error(`\n  Model file not found: ${resolved}\n`);
  process.exit(1);
}

console.log("\n  Loading model — 100% local, nothing leaves this device...");

const llama = await getLlama();
const model = await llama.loadModel({ modelPath: resolved });
const context = await model.createContext();
const session = new LlamaChatSession({ contextSequence: context.getSequence() });

console.log("  Ready. Type a message — 'exit' to quit.\n");

const rl = createInterface({ input, output });

try {
  while (true) {
    const message = (await rl.question("you › ")).trim();
    if (!message) continue;
    if (message === "exit" || message === "quit") break;

    process.stdout.write("ai  › ");
    // Stream tokens as the model generates them, just like a hosted chat API —
    // except this is happening entirely on your machine.
    await session.prompt(message, {
      onTextChunk(chunk) {
        process.stdout.write(chunk);
      },
    });
    process.stdout.write("\n\n");
  }
} finally {
  rl.close();
  console.log("\n  Done. This conversation never touched a server.\n");
}
