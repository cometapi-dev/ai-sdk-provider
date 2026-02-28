import { describe, it, expect } from 'vitest';
import { createCometAPI, cometapi } from './cometapi-provider';

describe('createCometAPI', () => {
  it('should create a provider instance', () => {
    const provider = createCometAPI({ apiKey: 'test-key' });
    expect(provider).toBeDefined();
    expect(typeof provider).toBe('function');
  });

  it('should create a language model', () => {
    const provider = createCometAPI({ apiKey: 'test-key' });
    const model = provider('gpt-5.1');
    expect(model).toBeDefined();
    expect(model.modelId).toBe('gpt-5.1');
  });

  it('should create a language model via languageModel()', () => {
    const provider = createCometAPI({ apiKey: 'test-key' });
    const model = provider.languageModel('claude-sonnet-4-6');
    expect(model).toBeDefined();
    expect(model.modelId).toBe('claude-sonnet-4-6');
  });

  it('should create a chat model', () => {
    const provider = createCometAPI({ apiKey: 'test-key' });
    const model = provider.chatModel('gemini-3.1-pro-preview');
    expect(model).toBeDefined();
    expect(model.modelId).toBe('gemini-3.1-pro-preview');
  });

  it('should create an embedding model', () => {
    const provider = createCometAPI({ apiKey: 'test-key' });
    const model = provider.textEmbeddingModel('text-embedding-3-large');
    expect(model).toBeDefined();
    expect(model.modelId).toBe('text-embedding-3-large');
  });

  it('should create an image model', () => {
    const provider = createCometAPI({ apiKey: 'test-key' });
    const model = provider.imageModel('dall-e-3');
    expect(model).toBeDefined();
    expect(model.modelId).toBe('dall-e-3');
  });

  it('should use custom base URL', () => {
    const provider = createCometAPI({
      apiKey: 'test-key',
      baseURL: 'https://custom.cometapi.com/v1',
    });
    const model = provider('gpt-5.1');
    expect(model).toBeDefined();
  });

  it('should export a default provider instance', () => {
    expect(cometapi).toBeDefined();
    expect(typeof cometapi).toBe('function');
  });
});
