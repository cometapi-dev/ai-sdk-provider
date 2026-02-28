/**
 * Live integration test — verifies real API calls work.
 * Run: npx tsx test-live.ts
 */
import { createCometAPI } from "./src/cometapi-provider";
import { generateText, streamText } from "ai";

const cometapi = createCometAPI({
  apiKey: process.env.COMETAPI_KEY,
});

async function testChat(modelId: string) {
  console.log(`\n✦ Testing chat: ${modelId}`);
  const { text, usage } = await generateText({
    model: cometapi(modelId),
    prompt: 'Say "hello" and nothing else.',
    maxOutputTokens: 20,
  });
  console.log(`  ✓ Response: "${text.trim()}"`);
  console.log(`  ✓ Usage: ${JSON.stringify(usage)}`);
}

async function testStream(modelId: string) {
  console.log(`\n✦ Testing stream: ${modelId}`);
  const result = streamText({
    model: cometapi(modelId),
    prompt: "Count from 1 to 5, separated by commas.",
    maxOutputTokens: 30,
  });
  let full = "";
  for await (const chunk of result.textStream) {
    full += chunk;
  }
  console.log(`  ✓ Streamed: "${full.trim()}"`);
  console.log(`  ✓ Usage: ${JSON.stringify(await result.usage)}`);
}

async function testEmbedding(modelId: string) {
  console.log(`\n✦ Testing embedding: ${modelId}`);
  const model = cometapi.textEmbeddingModel(modelId);
  const result = await model.doEmbed({ values: ["Hello, world!"] });
  const embedding = result.embeddings[0];
  console.log(`  ✓ Dimensions: ${embedding.length}`);
  console.log(
    `  ✓ First 5: [${embedding
      .slice(0, 5)
      .map((n) => n.toFixed(6))
      .join(", ")}]`,
  );
}

async function testEmbedMany(modelId: string) {
  console.log(`\n✦ Testing embedMany: ${modelId}`);
  const model = cometapi.textEmbeddingModel(modelId);
  const result = await model.doEmbed({
    values: ["sunny day", "rainy afternoon"],
  });
  console.log(
    `  ✓ Count: ${result.embeddings.length}, Dims: ${result.embeddings[0].length}`,
  );
}

async function testImage(modelId: string) {
  console.log(`\n✦ Testing image: ${modelId}`);
  const model = cometapi.imageModel(modelId);
  const result = await model.doGenerate({
    prompt: "A red circle on a white background",
    n: 1,
    size: "1024x1024",
    aspectRatio: undefined,
    seed: undefined,
    providerOptions: {},
  });
  const img = result.images[0];
  const size = img
    ? typeof img === "string"
      ? img.length
      : img.byteLength
    : 0;
  console.log(`  ✓ Got image, ~${Math.round(size / 1024)}KB`);
}

async function main() {
  console.log("=== CometAPI Provider Live Tests ===\n");

  // Chat models
  await testChat("gpt-5.1");
  await testChat("claude-sonnet-4-6");
  await testChat("gemini-3-pro-preview");
  await testChat("gpt-5-mini");

  // Streaming
  await testStream("gpt-5-mini");

  // Embeddings
  await testEmbedding("text-embedding-3-large");
  await testEmbedMany("text-embedding-3-large");

  // Image generation
  await testImage("dall-e-3");

  console.log("\n=== All tests passed! ===");
}

main().catch((err) => {
  console.error("\n✗ Test failed:", err.message || err);
  process.exit(1);
});
