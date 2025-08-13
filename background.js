// Chrome Extension Background Service Worker
// Handles Ollama and OpenRouter API communication to avoid CORS issues

// API configuration cache
let apiCache = {
  openrouterApiKey: null,
  selectedModel: null,
  selectedProvider: null,
  ollamaBaseUrl: 'http://localhost:11434',
  ollamaModel: null,
  lastUpdate: null
};

// Cache refresh interval (5 minutes)
const CACHE_REFRESH_INTERVAL = 5 * 60 * 1000;

// Initialize background script
chrome.runtime.onInstalled.addListener(() => {
  console.log('n8n boy extension installed');
  refreshApiKeyCache();
});

// Refresh API cache from storage
async function refreshApiKeyCache() {
  try {
    const result = await chrome.storage.sync.get([
      'openrouterApiKey',
      'selectedModel', 
      'selectedProvider',
      'ollamaBaseUrl',
      'ollamaModel'
    ]);
    
    apiCache = {
      openrouterApiKey: result.openrouterApiKey || null,
      selectedModel: result.selectedModel || null,
      selectedProvider: result.selectedProvider || 'ollama',
      ollamaBaseUrl: result.ollamaBaseUrl || 'http://localhost:11434',
      ollamaModel: result.ollamaModel || 'llama3.2',
      lastUpdate: Date.now()
    };
    
    console.log('API cache refreshed:', { ...apiCache, openrouterApiKey: '***' });
  } catch (error) {
    console.error('Error refreshing API cache:', error);
  }
}

// Periodic cache refresh
setInterval(refreshApiKeyCache, CACHE_REFRESH_INTERVAL);

// Ollama API helper functions
class OllamaClient {
  constructor(baseUrl = 'http://localhost:11434') {
    this.baseUrl = baseUrl.replace(/\/$/, ''); // Remove trailing slash
  }

  async testConnection() {
    try {
      const response = await fetch(`${this.baseUrl}/api/version`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        return { success: true, data };
      } else {
        return { 
          success: false, 
          error: `Server responded with status ${response.status}` 
        };
      }
    } catch (error) {
      return { 
        success: false, 
        error: `Connection failed: ${error.message}` 
      };
    }
  }

  async getModels() {
    try {
      const response = await fetch(`${this.baseUrl}/api/tags`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        return { 
          success: true, 
          models: data.models || [] 
        };
      } else {
        return { 
          success: false, 
          error: `Failed to fetch models: ${response.status}`,
          models: []
        };
      }
    } catch (error) {
      return { 
        success: false, 
        error: `Error fetching models: ${error.message}`,
        models: []
      };
    }
  }

  async generateChat(messages, model, options = {}) {
    try {
      const payload = {
        model: model,
        messages: messages,
        stream: options.stream || false,
        options: {
          temperature: options.temperature || 0.7,
          num_predict: options.max_tokens || 3000,
          ...options.modelOptions
        }
      };

      // Add JSON mode if requested
      if (options.format === 'json') {
        payload.format = 'json';
      }

      const response = await fetch(`${this.baseUrl}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      return response;
    } catch (error) {
      throw new Error(`Ollama chat request failed: ${error.message}`);
    }
  }

  async generateCompletion(prompt, model, options = {}) {
    try {
      const payload = {
        model: model,
        prompt: prompt,
        stream: options.stream || false,
        options: {
          temperature: options.temperature || 0.7,
          num_predict: options.max_tokens || 3000,
          ...options.modelOptions
        }
      };

      // Add JSON mode if requested
      if (options.format === 'json') {
        payload.format = 'json';
      }

      const response = await fetch(`${this.baseUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      return response;
    } catch (error) {
      throw new Error(`Ollama completion request failed: ${error.message}`);
    }
  }

  async generateEmbeddings(input, model) {
    try {
      const payload = {
        model: model,
        prompt: input
      };

      const response = await fetch(`${this.baseUrl}/api/embeddings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const data = await response.json();
        return { 
          success: true, 
          embedding: data.embedding 
        };
      } else {
        return { 
          success: false, 
          error: `Embeddings failed: ${response.status}` 
        };
      }
    } catch (error) {
      return { 
        success: false, 
        error: `Embeddings error: ${error.message}` 
      };
    }
  }
}

// OpenRouter API helper functions
class OpenRouterClient {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseUrl = 'https://openrouter.ai/api/v1';
  }

  async generateChat(messages, model, options = {}) {
    try {
      const payload = {
        model: model,
        messages: messages,
        temperature: options.temperature || 0.7,
        max_tokens: options.max_tokens || 3000,
        stream: options.stream || false
      };

      // Add JSON mode for compatible models
      if (options.format === 'json') {
        payload.response_format = { type: 'json_object' };
      }

      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': chrome.runtime.getURL(''),
          'X-Title': 'n8n Boy Extension'
        },
        body: JSON.stringify(payload)
      });

      return response;
    } catch (error) {
      throw new Error(`OpenRouter chat request failed: ${error.message}`);
    }
  }
}

// Message handlers
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  // Handle async operations
  (async () => {
    try {
      switch (request.action) {
        case 'refreshApiKeyCache':
          await refreshApiKeyCache();
          sendResponse({ success: true });
          break;

        case 'testOllamaConnection':
          const client = new OllamaClient(request.baseUrl);
          const result = await client.testConnection();
          sendResponse(result);
          break;

        case 'getOllamaModels':
          const modelsClient = new OllamaClient(request.baseUrl);
          const modelsResult = await modelsClient.getModels();
          sendResponse(modelsResult);
          break;

        case 'generateChat':
          const chatResult = await handleChatGeneration(request);
          sendResponse(chatResult);
          break;

        case 'generateCompletion':
          const completionResult = await handleCompletionGeneration(request);
          sendResponse(completionResult);
          break;

        case 'generateEmbeddings':
          const embeddingsResult = await handleEmbeddingsGeneration(request);
          sendResponse(embeddingsResult);
          break;

        case 'streamChat':
          await handleStreamingChat(request, sender);
          sendResponse({ success: true });
          break;

        default:
          sendResponse({ success: false, error: 'Unknown action' });
      }
    } catch (error) {
      console.error('Background script error:', error);
      sendResponse({ success: false, error: error.message });
    }
  })();

  // Return true to indicate we'll respond asynchronously
  return true;
});

// Handle chat generation requests
async function handleChatGeneration(request) {
  const { messages, options = {} } = request;
  let { model } = request;
  
  // If no model specified, use the default for the configured provider
  if (!model) {
    if (apiCache.selectedProvider === 'ollama') {
      model = apiCache.ollamaModel || 'llama3.2';
    } else {
      model = apiCache.selectedModel || 'anthropic/claude-3.5-sonnet';
    }
  }
  
  // Determine provider from model or use cache
  const provider = getProviderForModel(model);
  
  if (provider === 'ollama') {
    const ollamaModel = extractOllamaModelName(model);
    const client = new OllamaClient(apiCache.ollamaBaseUrl);
    
    try {
      const response = await client.generateChat(messages, ollamaModel, options);
      
      if (response.ok) {
        const data = await response.json();
        return {
          success: true,
          data: {
            id: `ollama-${Date.now()}`,
            object: 'chat.completion',
            created: Math.floor(Date.now() / 1000),
            model: model,
            choices: [{
              index: 0,
              message: {
                role: 'assistant',
                content: data.message?.content || data.response || ''
              },
              finish_reason: 'stop'
            }],
            usage: {
              prompt_tokens: data.prompt_eval_count || 0,
              completion_tokens: data.eval_count || 0,
              total_tokens: (data.prompt_eval_count || 0) + (data.eval_count || 0)
            }
          }
        };
      } else {
        throw new Error(`Ollama API error: ${response.status}`);
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  } else {
    // OpenRouter
    if (!apiCache.openrouterApiKey) {
      return { success: false, error: 'OpenRouter API key not configured' };
    }

    const client = new OpenRouterClient(apiCache.openrouterApiKey);
    
    try {
      const response = await client.generateChat(messages, model, options);
      
      if (response.ok) {
        const data = await response.json();
        return { success: true, data };
      } else {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error?.message || `OpenRouter API error: ${response.status}`);
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

// Handle completion generation requests
async function handleCompletionGeneration(request) {
  const { prompt, model, options = {} } = request;
  
  const provider = getProviderForModel(model);
  
  if (provider === 'ollama') {
    const ollamaModel = extractOllamaModelName(model);
    const client = new OllamaClient(apiCache.ollamaBaseUrl);
    
    try {
      const response = await client.generateCompletion(prompt, ollamaModel, options);
      
      if (response.ok) {
        const data = await response.json();
        return {
          success: true,
          data: {
            id: `ollama-completion-${Date.now()}`,
            object: 'text_completion',
            created: Math.floor(Date.now() / 1000),
            model: model,
            choices: [{
              text: data.response || '',
              index: 0,
              finish_reason: 'stop'
            }],
            usage: {
              prompt_tokens: data.prompt_eval_count || 0,
              completion_tokens: data.eval_count || 0,
              total_tokens: (data.prompt_eval_count || 0) + (data.eval_count || 0)
            }
          }
        };
      } else {
        throw new Error(`Ollama API error: ${response.status}`);
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  } else {
    // Convert completion to chat format for OpenRouter
    const messages = [{ role: 'user', content: prompt }];
    return await handleChatGeneration({ messages, model, options });
  }
}

// Handle embeddings generation requests
async function handleEmbeddingsGeneration(request) {
  const { input, model } = request;
  
  const provider = getProviderForModel(model);
  
  if (provider === 'ollama') {
    const ollamaModel = extractOllamaModelName(model);
    const client = new OllamaClient(apiCache.ollamaBaseUrl);
    
    const result = await client.generateEmbeddings(input, ollamaModel);
    return result;
  } else {
    return { success: false, error: 'OpenRouter embeddings not supported' };
  }
}

// Handle streaming chat requests
async function handleStreamingChat(request, sender) {
  const { messages, model, options = {} } = request;
  const tabId = sender.tab?.id;
  
  if (!tabId) {
    console.error('No tab ID for streaming request');
    return;
  }

  const provider = getProviderForModel(model);
  
  if (provider === 'ollama') {
    const ollamaModel = extractOllamaModelName(model);
    const client = new OllamaClient(apiCache.ollamaBaseUrl);
    
    try {
      const response = await client.generateChat(messages, ollamaModel, { ...options, stream: true });
      
      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.trim()) {
            try {
              const chunk = JSON.parse(line);
              
              // Send chunk to content script
              chrome.tabs.sendMessage(tabId, {
                action: 'streamChunk',
                data: {
                  id: `ollama-${Date.now()}`,
                  object: 'chat.completion.chunk',
                  created: Math.floor(Date.now() / 1000),
                  model: model,
                  choices: [{
                    index: 0,
                    delta: {
                      content: chunk.message?.content || ''
                    },
                    finish_reason: chunk.done ? 'stop' : null
                  }]
                }
              });

              if (chunk.done) break;
            } catch (parseError) {
              console.error('Error parsing Ollama stream chunk:', parseError);
            }
          }
        }
      }

      // Send completion signal
      chrome.tabs.sendMessage(tabId, {
        action: 'streamComplete'
      });

    } catch (error) {
      chrome.tabs.sendMessage(tabId, {
        action: 'streamError',
        error: error.message
      });
    }
  } else {
    // OpenRouter streaming
    if (!apiCache.openrouterApiKey) {
      chrome.tabs.sendMessage(tabId, {
        action: 'streamError',
        error: 'OpenRouter API key not configured'
      });
      return;
    }

    const client = new OpenRouterClient(apiCache.openrouterApiKey);
    
    try {
      const response = await client.generateChat(messages, model, { ...options, stream: true });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error?.message || `OpenRouter API error: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            
            if (data === '[DONE]') {
              chrome.tabs.sendMessage(tabId, {
                action: 'streamComplete'
              });
              return;
            }

            try {
              const chunk = JSON.parse(data);
              chrome.tabs.sendMessage(tabId, {
                action: 'streamChunk',
                data: chunk
              });
            } catch (parseError) {
              console.error('Error parsing OpenRouter stream chunk:', parseError);
            }
          }
        }
      }
    } catch (error) {
      chrome.tabs.sendMessage(tabId, {
        action: 'streamError',
        error: error.message
      });
    }
  }
}

// Helper functions
function getProviderForModel(model) {
  // If no model specified, use the configured provider or default to Ollama
  if (!model) {
    return apiCache.selectedProvider || 'ollama';
  }
  
  if (model.startsWith('ollama/')) {
    return 'ollama';
  }
  
  // If configured provider is Ollama and model doesn't have prefix, assume Ollama
  if (apiCache.selectedProvider === 'ollama') {
    return 'ollama';
  }
  
  return 'openrouter';
}

function extractOllamaModelName(model) {
  if (model.startsWith('ollama/')) {
    return model.substring(7); // Remove 'ollama/' prefix
  }
  return model;
}

// Context menu setup (if needed)
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'n8n-boy-help',
    title: 'Ask n8n boy',
    contexts: ['selection']
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'n8n-boy-help' && info.selectionText) {
    chrome.tabs.sendMessage(tab.id, {
      action: 'openChatWithText',
      text: info.selectionText
    });
  }
});
