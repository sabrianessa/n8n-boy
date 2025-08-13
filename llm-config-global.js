/**
 * Centralized LLM Configuration for n8n boy extension
 *
 * This module contains OpenRouter and Ollama configuration and settings
 * for unified access to multiple LLM models.
 */

//=============================================================================
// TYPE DEFINITIONS
//=============================================================================

/**
 * Multi-provider model configuration interface
 */
window.LLM_CONFIG= {
  // Provider configurations
  providers: {
    openrouter: {
      id: 'openrouter',
      name: 'OpenRouter',
      apiEndpoint: 'https://openrouter.ai/api/v1/chat/completions',
      keyPrefix: 'sk-or-v1-',
      keyMinLength: 30,
      requiresApiKey: true,
      capabilities: {
        chat: true,
        completion: true,
        streaming: true,
        images: true,
        tools: true,
        embeddings: false,
        jsonMode: true
      }
    },
    ollama: {
      id: 'ollama',
      name: 'Ollama (Local)',
      apiEndpoint: 'http://localhost:11434',
      keyPrefix: null,
      keyMinLength: 0,
      requiresApiKey: false,
      capabilities: {
        chat: true,
        completion: true,
        streaming: true,
        images: false,
        tools: false,
        embeddings: true,
        jsonMode: true
      }
    }
  },

  // Default configurations
  defaultProvider: 'openrouter',
  defaultModel: 'anthropic/claude-sonnet-4',
  defaultOllamaModel: 'llama3.2:latest',

  // OpenRouter models
  openrouterModels: {
    'anthropic/claude-sonnet-4': {
      id: 'anthropic/claude-sonnet-4',
      name: 'Claude Sonnet 4 (🚀 Awesome)',
      provider: 'openrouter',
      description: 'Most capable model for complex reasoning and analysis',
      contextLength: 1000000,
      supportsImages: true,
      supportsTools: true
    },
    'moonshotai/kimi-k2': {
      id: 'moonshotai/kimi-k2',
      name: 'Kimi K2 (⚡ Super good)',
      provider: 'openrouter',
      description: 'High-performance Chinese-English bilingual model',
      contextLength: 128000,
      supportsImages: true,
      supportsTools: true
    },
    'openai/gpt-4.1': {
      id: 'openai/gpt-4.1',
      name: 'OpenAI GPT-4.1 (🔥 Pretty good)',
      provider: 'openrouter',
      description: 'Latest GPT-4 model with enhanced capabilities',
      contextLength: 128000,
      supportsImages: true,
      supportsTools: true
    },
    'deepseek/deepseek-chat-v3-0324': {
      id: 'deepseek/deepseek-chat-v3-0324',
      name: 'DeepSeek Chat V3 (🔥 Pretty good)',
      provider: 'openrouter',
      description: 'Advanced conversational model with strong performance',
      contextLength: 128000,
      supportsImages: true,
      supportsTools: true
    },
    'google/gemini-2.5-pro-preview': {
      id: 'google/gemini-2.5-pro-preview',
      name: 'Gemini 2.5 Pro (🐌 Good but slow)',
      provider: 'openrouter',
      description: 'Advanced multimodal model with strong reasoning',
      contextLength: 1000000,
      supportsImages: true,
      supportsTools: true
    },
    'x-ai/grok-4': {
      id: 'x-ai/grok-4',
      name: 'Grok 4 (🐌 Good but slow)',
      provider: 'openrouter',
      description: 'Advanced reasoning model with real-time knowledge',
      contextLength: 128000,
      supportsImages: true,
      supportsTools: true
    },
    'mistralai/mistral-large-2407': {
      id: 'mistralai/mistral-large-2407',
      name: 'Mistral Large (⚡ Decent but fast)',
      provider: 'openrouter',
      description: 'High-performance model for complex reasoning tasks',
      contextLength: 128000,
      supportsImages: true,
      supportsTools: true
    },
  },

  // Ollama models (populated dynamically)
  ollamaModels: {},

  // Combined models getter
  get models() {
    return { ...this.openrouterModels, ...this.ollamaModels };
  },

  // Temperature settings for different tasks
  temperatures: {
    codeGeneration: 0.2,
    promptOptimization: 0.3,
    promptGeneration: 0.7,
    jsonGeneration: 0.5,
    jsonFixing: 0.3,
    n8nHelper: 0.4,
    agentRouting: 0.1,
    workflowAgent: 0.4,
    troubleshootingAgent: 0.3,
    integrationAgent: 0.4,
    generalAgent: 0.5,
    default: 0.7
  },

  // Token limits
  maxTokens: 3000,

  // Optional headers for OpenRouter
  optionalHeaders: {
    httpReferer: undefined,
    xTitle: 'n8n Boy Extension',
  },

  // Ollama specific settings
  ollama: {
    defaultBaseUrl: 'http://localhost:11434',
    defaultModel: 'llama3.2:latest',
    timeout: 30000,
    retryAttempts: 3,
    retryDelay: 1000
  }
};

//=============================================================================
// INTERNAL MODELS (NOT USER-SELECTABLE)
//=============================================================================

/**
 * Internal models used by the system (e.g., orchestrator routing)
 */
const INTERNAL_MODELS = {
  'openai/gpt-4.1-mini': {
    id: 'openai/gpt-4.1-mini',
    name: 'OpenAI GPT-4.1 Mini',
    provider: 'openrouter',
    description: 'Fast and efficient model optimized for routing and classification',
    contextLength: 128000,
    supportsImages: true,
    supportsTools: true
  },
};

//=============================================================================
// UTILITY FUNCTIONS
//=============================================================================

/**
 * Get provider configuration
 */
window.getProviderConfig = function(providerId) {
  return LLM_CONFIG.providers[providerId] || null;
}

/**
 * Get model configuration by name
 */
window.getModelConfig = function(modelName){
  return LLM_CONFIG.models[modelName] || null;
}

/**
 * Get model configuration by ID
 */
window.getModelConfigById = function(modelId){
  return Object.values(LLM_CONFIG.models).find(model => model.id === modelId) || null;
}

/**
 * Get temperature for a specific task
 */
window.getTemperature = function(taskType){
  return LLM_CONFIG.temperatures[taskType] || LLM_CONFIG.temperatures.default;
}

/**
 * Validate OpenRouter API key format
 */
window.validateApiKey = function(apiKey){
  return !!(apiKey &&
         apiKey.startsWith(LLM_CONFIG.providers.openrouter.keyPrefix) &&
         apiKey.length >= LLM_CONFIG.providers.openrouter.keyMinLength);
}

/**
 * Validate Ollama base URL format
 */
window.validateOllamaUrl = function(url) {
  try {
    const urlObj = new URL(url);
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Get all available model names
 */
window.getModelNames = function(){
  return Object.keys(LLM_CONFIG.models);
}

/**
 * Get all available model IDs
 */
window.getModelIds = function(){
  return Object.values(LLM_CONFIG.models).map(model => model.id);
}

/**
 * Get default model configuration
 */
window.getDefaultModel = function() {
  const defaultModelName = Object.keys(LLM_CONFIG.models).find(
    name => LLM_CONFIG.models[name].id === LLM_CONFIG.defaultModel,
  );
  return LLM_CONFIG.models[defaultModelName || 'anthropic/claude-sonnet-4'];
}

/**
 * Get internal model configuration (for system use only)
 */
window.getInternalModelConfig = function(modelId){
  return INTERNAL_MODELS[modelId] || null;
}

/**
 * Update Ollama models dynamically
 */
window.updateOllamaModels = function(models) {
  LLM_CONFIG.ollamaModels = {};
  models.forEach(model => {
    const modelId = `ollama/${model.name}`;
    LLM_CONFIG.ollamaModels[modelId] = {
      id: modelId,
      name: `${model.name} (🏠 Local)`,
      provider: 'ollama',
      description: model.details?.description || `Local Ollama model: ${model.name}`,
      contextLength: model.details?.parameter_size || 4096,
      supportsImages: false,
      supportsTools: false,
      rawName: model.name,
      size: model.size,
      modifiedAt: model.modified_at
    };
  });
}

/**
 * Get provider for a model
 */
window.getModelProvider = function(modelId) {
  const model = getModelConfigById(modelId);
  return model ? model.provider : null;
}

/**
 * Check if model supports capability
 */
window.modelSupportsCapability = function(modelId, capability) {
  const model = getModelConfigById(modelId);
  if (!model) return false;
  
  const provider = getProviderConfig(model.provider);
  if (!provider) return false;
  
  return provider.capabilities[capability] || false;
}

// Export main configuration object for direct access
// LLM_CONFIG available as window.LLM_CONFIG
