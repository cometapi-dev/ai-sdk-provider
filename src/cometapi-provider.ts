import {
  OpenAICompatibleChatLanguageModel,
  OpenAICompatibleEmbeddingModel,
  OpenAICompatibleImageModel,
} from "@ai-sdk/openai-compatible";
import type {
  EmbeddingModelV2,
  ImageModelV2,
  LanguageModelV2,
  ProviderV2,
} from "@ai-sdk/provider";
import { loadApiKey, withoutTrailingSlash } from "@ai-sdk/provider-utils";
import type { FetchFunction } from "@ai-sdk/provider-utils";

export interface CometAPIProviderSettings {
  /**
   * CometAPI API key. Defaults to the `COMETAPI_KEY` environment variable.
   */
  apiKey?: string;

  /**
   * Base URL for the API calls.
   * @default 'https://api.cometapi.com/v1'
   */
  baseURL?: string;

  /**
   * Custom headers to include in the requests.
   */
  headers?: Record<string, string>;

  /**
   * Custom fetch implementation.
   */
  fetch?: FetchFunction;
}

export interface CometAPIProvider extends ProviderV2 {
  (modelId: string): LanguageModelV2;
  languageModel(modelId: string): LanguageModelV2;
  chatModel(modelId: string): LanguageModelV2;
  completionModel(modelId: string): LanguageModelV2;
  textEmbeddingModel(modelId: string): EmbeddingModelV2<string>;
  imageModel(modelId: string): ImageModelV2;
}

export function createCometAPI(
  options: CometAPIProviderSettings = {},
): CometAPIProvider {
  const baseURL = withoutTrailingSlash(
    options.baseURL ?? "https://api.cometapi.com/v1",
  );

  const getHeaders = () => ({
    Authorization: `Bearer ${loadApiKey({
      apiKey: options.apiKey,
      environmentVariableName: "COMETAPI_KEY",
      description: "CometAPI API key",
    })}`,
    ...options.headers,
  });

  const getCommonConfig = (modelType: string) => ({
    provider: `cometapi.${modelType}`,
    url: ({ path }: { path: string }) => `${baseURL}${path}`,
    headers: getHeaders,
    fetch: options.fetch,
  });

  const createChatModel = (modelId: string) =>
    new OpenAICompatibleChatLanguageModel(modelId, getCommonConfig("chat"));

  const createEmbeddingModel = (modelId: string) =>
    new OpenAICompatibleEmbeddingModel(modelId, getCommonConfig("embedding"));

  const createImageModel = (modelId: string) =>
    new OpenAICompatibleImageModel(modelId, getCommonConfig("image"));

  const provider = (modelId: string) => createChatModel(modelId);

  provider.languageModel = createChatModel;
  provider.chatModel = createChatModel;
  provider.completionModel = createChatModel;
  provider.textEmbeddingModel = createEmbeddingModel;
  provider.imageModel = createImageModel;

  return provider as CometAPIProvider;
}

/**
 * Default CometAPI provider instance. It uses the `COMETAPI_KEY`
 * environment variable for authentication.
 */
export const cometapi = createCometAPI();
