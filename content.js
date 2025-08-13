// n8n Boy Chrome Extension Content Script
// Enhanced with Ollama support and multi-provider orchestration

(function() {
  'use strict';

  // Prevent multiple injections
  if (window.n8nBoyInjected) {
    return;
  }
  window.n8nBoyInjected = true;

  // Global configuration and state
  let extensionConfig = {
    isEnabled: true,
    selectedProvider: 'ollama',
    selectedModel: 'ollama/llama3.2',
    connectionTheme: 'matrix',
    fabChatTheme: 'matrix',
    openrouterApiKey: null,
    ollamaBaseUrl: 'http://localhost:11434',
    ollamaModel: 'llama3.2'
  };

  // Chat state management
  let chatState = {
    isOpen: false,
    isStreaming: false,
    currentConversation: [],
    pendingRequest: null,
    streamBuffer: ''
  };

  // Performance monitoring
  class PerformanceMonitor {
    constructor() {
      this.metrics = new Map();
      this.enabled = true;
    }

    startTimer(name) {
      if (!this.enabled) return;
      this.metrics.set(name, {
        start: performance.now(),
        memory: this.getMemoryUsage()
      });
    }

    endTimer(name) {
      if (!this.enabled) return;
      const metric = this.metrics.get(name);
      if (!metric) return;

      const duration = performance.now() - metric.start;
      const memoryDelta = this.getMemoryUsage() - metric.memory;
      
      console.log(`[n8n Boy] ${name}: ${duration.toFixed(2)}ms, Memory: ${memoryDelta}KB`);
      this.metrics.delete(name);
      
      return { duration, memoryDelta };
    }

    getMemoryUsage() {
      return performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1024) : 0;
    }
  }

  const performanceMonitor = new PerformanceMonitor();

  // Multi-provider API client
  class ProviderClient {
    constructor() {
      this.supportedProviders = ['openrouter', 'ollama'];
    }

    async generateChat(messages, options = {}) {
      const provider = this.getProviderForModel(extensionConfig.selectedModel);
      
      if (provider === 'ollama') {
        return this.generateOllamaChat(messages, options);
      } else {
        return this.generateOpenRouterChat(messages, options);
      }
    }

    async generateOllamaChat(messages, options = {}) {
      const model = this.extractOllamaModelName(extensionConfig.selectedModel);
      
      return new Promise((resolve, reject) => {
        // Check if chrome runtime is available
        if (!chrome.runtime || !chrome.runtime.sendMessage) {
          reject(new Error('Extension context invalidated. Please reload the page.'));
          return;
        }

        try {
          chrome.runtime.sendMessage({
            action: 'generateChat',
            messages: messages,
            model: extensionConfig.selectedModel,
            options: {
              temperature: options.temperature || 0.7,
              max_tokens: options.maxTokens || 3000,
              format: options.jsonMode ? 'json' : undefined,
              stream: false
            }
          }, (response) => {
            if (chrome.runtime.lastError) {
              const error = chrome.runtime.lastError.message;
              if (error.includes('Extension context invalidated')) {
                reject(new Error('Extension context invalidated. Please reload the page.'));
              } else {
                reject(new Error(`Runtime error: ${error}`));
              }
            } else if (response && response.success) {
              resolve(response.data);
            } else {
              reject(new Error(response?.error || 'Ollama request failed'));
            }
          });
        } catch (error) {
          reject(new Error('Extension context invalidated. Please reload the page.'));
        }
      });
    }

    async generateOpenRouterChat(messages, options = {}) {
      return new Promise((resolve, reject) => {
        // Check if chrome runtime is available
        if (!chrome.runtime || !chrome.runtime.sendMessage) {
          reject(new Error('Extension context invalidated. Please reload the page.'));
          return;
        }

        try {
          chrome.runtime.sendMessage({
            action: 'generateChat',
            messages: messages,
            model: extensionConfig.selectedModel,
            options: {
              temperature: options.temperature || 0.7,
              max_tokens: options.maxTokens || 3000,
              format: options.jsonMode ? 'json' : undefined,
              stream: false
            }
          }, (response) => {
            if (chrome.runtime.lastError) {
              const error = chrome.runtime.lastError.message;
              if (error.includes('Extension context invalidated')) {
                reject(new Error('Extension context invalidated. Please reload the page.'));
              } else {
                reject(new Error(`Runtime error: ${error}`));
              }
            } else if (response && response.success) {
              resolve(response.data);
            } else {
              reject(new Error(response?.error || 'OpenRouter request failed'));
            }
          });
        } catch (error) {
          reject(new Error('Extension context invalidated. Please reload the page.'));
        }
      });
    }

    async streamChat(messages, onChunk, onComplete, onError) {
      chatState.isStreaming = true;
      chatState.streamBuffer = '';

      // Check if chrome runtime is available
      if (!chrome.runtime || !chrome.runtime.sendMessage) {
        onError(new Error('Extension context invalidated. Please reload the page.'));
        return;
      }

      try {
        chrome.runtime.sendMessage({
          action: 'streamChat',
          messages: messages,
          model: extensionConfig.selectedModel,
          options: {
            temperature: 0.7,
            max_tokens: 3000,
            stream: true
          }
        }, (response) => {
          if (chrome.runtime.lastError) {
            const error = chrome.runtime.lastError.message;
            if (error.includes('Extension context invalidated')) {
              onError(new Error('Extension context invalidated. Please reload the page.'));
            } else {
              onError(new Error(`Runtime error: ${error}`));
            }
          } else if (!response || !response.success) {
            onError(new Error(response?.error || 'Streaming request failed'));
          }
        });
      } catch (error) {
        onError(new Error('Extension context invalidated. Please reload the page.'));
      }
    }

    // Utility function to check extension context health
    isExtensionContextValid() {
      try {
        return !!(chrome && chrome.runtime && chrome.runtime.sendMessage && chrome.runtime.id);
      } catch (error) {
        return false;
      }
    }

    getProviderForModel(model) {
      if (model.startsWith('ollama/')) {
        return 'ollama';
      }
      return 'openrouter';
    }

    extractOllamaModelName(model) {
      if (model.startsWith('ollama/')) {
        return model.substring(7);
      }
      return model;
    }

    getProviderCapabilities(provider) {
      const providers = {
        openrouter: {
          chat: true,
          completion: true,
          streaming: true,
          images: true,
          tools: true,
          embeddings: false,
          jsonMode: true
        },
        ollama: {
          chat: true,
          completion: true,
          streaming: true,
          images: false,
          tools: false,
          embeddings: true,
          jsonMode: true
        }
      };
      return providers[provider] || {};
    }
  }

  const providerClient = new ProviderClient();

  // Multi-agent orchestration system
  class AgentOrchestrator {
    constructor() {
      this.agents = {
        workflow: new WorkflowAgent(),
        troubleshooting: new TroubleshootingAgent(),
        integration: new IntegrationAgent(),
        general: new GeneralAgent()
      };
      this.routingModel = 'openai/gpt-4.1-mini'; // Fast routing model
    }

    async routeRequest(userInput, context = {}) {
      try {
        const routingPrompt = this.buildRoutingPrompt(userInput, context);
        
        const response = await providerClient.generateChat([
          { role: 'system', content: routingPrompt },
          { role: 'user', content: userInput }
        ], {
          temperature: 0.1,
          maxTokens: 100,
          jsonMode: true
        });

        const routing = this.parseRoutingResponse(response);
        const selectedAgent = this.agents[routing.agent] || this.agents.general;
        
        console.log(`[n8n Boy] Routing to ${routing.agent} agent:`, routing.confidence);
        
        return {
          agent: selectedAgent,
          agentType: routing.agent,
          confidence: routing.confidence,
          reasoning: routing.reasoning
        };
      } catch (error) {
        console.warn('[n8n Boy] Routing failed, using general agent:', error);
        return {
          agent: this.agents.general,
          agentType: 'general',
          confidence: 0.5,
          reasoning: 'Fallback due to routing error'
        };
      }
    }

    buildRoutingPrompt(userInput, context) {
      return `You are an AI routing system for n8n automation help. Analyze the user's request and determine the best specialized agent.

Available agents:
- workflow: n8n workflow creation, node connections, logic flows
- troubleshooting: debugging errors, fixing broken workflows, performance issues  
- integration: connecting external services, API configurations, authentication
- general: basic questions, documentation, general guidance

Context: ${JSON.stringify(context)}

Respond with JSON: {"agent": "agent_name", "confidence": 0.0-1.0, "reasoning": "brief explanation"}

Choose the most appropriate agent based on the user's needs.`;
    }

    parseRoutingResponse(response) {
      try {
        const content = response.choices[0].message.content;
        const parsed = JSON.parse(content);
        
        return {
          agent: parsed.agent || 'general',
          confidence: Math.max(0, Math.min(1, parsed.confidence || 0.5)),
          reasoning: parsed.reasoning || 'No reasoning provided'
        };
      } catch (error) {
        console.warn('[n8n Boy] Failed to parse routing response:', error);
        return {
          agent: 'general',
          confidence: 0.3,
          reasoning: 'Parsing error fallback'
        };
      }
    }
  }

  // Specialized agents
  class WorkflowAgent {
    async processRequest(userInput, context = {}) {
      const systemPrompt = `You are a specialized n8n workflow expert. Help users create, modify, and optimize n8n workflows.

Your expertise includes:
- Node selection and configuration
- Workflow logic and branching
- Data transformation and mapping
- Performance optimization
- Best practices and patterns

Current context: ${JSON.stringify(context)}

Provide practical, actionable advice with specific node recommendations and configuration examples.`;

      return await providerClient.generateChat([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userInput }
      ], {
        temperature: 0.4,
        maxTokens: 3000
      });
    }
  }

  class TroubleshootingAgent {
    async processRequest(userInput, context = {}) {
      const systemPrompt = `You are a specialized n8n troubleshooting expert. Help users diagnose and fix workflow issues.

Your expertise includes:
- Error analysis and resolution
- Debugging techniques
- Performance troubleshooting
- Data flow issues
- Node connectivity problems

Current context: ${JSON.stringify(context)}

Provide step-by-step debugging instructions and specific solutions to identified problems.`;

      return await providerClient.generateChat([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userInput }
      ], {
        temperature: 0.3,
        maxTokens: 3000
      });
    }
  }

  class IntegrationAgent {
    async processRequest(userInput, context = {}) {
      const systemPrompt = `You are a specialized n8n integration expert. Help users connect and configure external services.

Your expertise includes:
- API authentication and configuration
- Service-specific node setup
- Data mapping between services
- Webhook configuration
- Third-party service limitations

Current context: ${JSON.stringify(context)}

Provide detailed configuration steps and example payloads for integrations.`;

      return await providerClient.generateChat([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userInput }
      ], {
        temperature: 0.4,
        maxTokens: 3000
      });
    }
  }

  class GeneralAgent {
    async processRequest(userInput, context = {}) {
      const systemPrompt = `You are a helpful n8n assistant. Provide general guidance and support for n8n automation platform.

Your role includes:
- Answering basic questions about n8n
- Providing documentation links
- General workflow guidance
- Feature explanations
- Getting started help

Current context: ${JSON.stringify(context)}

Be helpful, concise, and guide users to more specific help when needed.`;

      return await providerClient.generateChat([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userInput }
      ], {
        temperature: 0.5,
        maxTokens: 3000
      });
    }
  }

  const orchestrator = new AgentOrchestrator();

  // UI Components
  class ChatUI {
    constructor() {
      this.container = null;
      this.fab = null;
      this.chatBox = null;
      this.messagesContainer = null;
      this.inputField = null;
      this.modelIndicator = null;
      this.theme = extensionConfig.fabChatTheme;
    }

    init() {
      this.injectStyles();
      this.createFAB();
      this.createChatBox();
      this.updateModelIndicator();
    }

    injectStyles() {
      if (document.getElementById('n8n-boy-styles')) return;

      const link = document.createElement('link');
      link.id = 'n8n-boy-styles';
      link.rel = 'stylesheet';
      link.href = chrome.runtime.getURL('hacker-notification.css');
      document.head.appendChild(link);

      const styles = document.createElement('style');
      styles.id = 'n8n-boy-chat-styles';
      styles.textContent = this.getChatStyles();
      document.head.appendChild(styles);
    }

    getChatStyles() {
      const theme = this.getThemeStyles();
      
      return `
        /* n8n Boy Chat Interface */
        .n8n-boy-fab {
          position: fixed;
          bottom: 20px;
          right: 20px;
          width: 60px;
          height: 60px;
          background: ${theme.primary};
          border: 2px solid ${theme.border};
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 12px ${theme.shadow};
          z-index: 999998;
          transition: all 0.3s ease;
          font-size: 24px;
          color: ${theme.text};
          user-select: none;
        }

        .n8n-boy-fab:hover {
          transform: scale(1.1);
          box-shadow: 0 6px 20px ${theme.shadowHover};
        }

        .n8n-boy-fab.pulse {
          animation: n8nBoyPulse 2s infinite;
        }

        @keyframes n8nBoyPulse {
          0% { box-shadow: 0 4px 12px ${theme.shadow}; }
          50% { box-shadow: 0 4px 20px ${theme.shadowHover}; }
          100% { box-shadow: 0 4px 12px ${theme.shadow}; }
        }

        .n8n-boy-chat-container {
          position: fixed;
          bottom: 100px;
          right: 20px;
          width: 400px;
          height: 600px;
          background: ${theme.background};
          border: 2px solid ${theme.border};
          border-radius: 12px;
          display: none;
          flex-direction: column;
          z-index: 999999;
          box-shadow: 0 8px 32px ${theme.shadow};
          font-family: 'IBM Plex Mono', monospace;
          overflow: hidden;
          backdrop-filter: blur(10px);
        }

        .n8n-boy-chat-header {
          padding: 16px;
          background: ${theme.headerBg};
          border-bottom: 1px solid ${theme.border};
          display: flex;
          align-items: center;
          justify-content: space-between;
          min-height: 60px;
        }

        .n8n-boy-chat-title {
          color: ${theme.text};
          font-size: 14px;
          font-weight: 600;
          margin: 0;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .n8n-boy-model-indicator {
          background: ${theme.accent};
          color: ${theme.background};
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 10px;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .n8n-boy-close-btn {
          background: none;
          border: none;
          color: ${theme.textDim};
          cursor: pointer;
          font-size: 20px;
          padding: 4px;
          border-radius: 4px;
          transition: color 0.2s ease;
        }

        .n8n-boy-close-btn:hover {
          color: ${theme.text};
          background: ${theme.hover};
        }

        .n8n-boy-messages {
          flex: 1;
          overflow-y: auto;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .n8n-boy-message {
          display: flex;
          flex-direction: column;
          gap: 4px;
          animation: n8nBoyMessageSlide 0.3s ease-out;
        }

        @keyframes n8nBoyMessageSlide {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .n8n-boy-message.user {
          align-items: flex-end;
        }

        .n8n-boy-message.assistant {
          align-items: flex-start;
        }

        .n8n-boy-message-content {
          max-width: 85%;
          padding: 12px 16px;
          border-radius: 12px;
          font-size: 13px;
          line-height: 1.4;
          word-wrap: break-word;
        }

        .n8n-boy-message.user .n8n-boy-message-content {
          background: ${theme.userMessage};
          color: ${theme.userMessageText};
        }

        .n8n-boy-message.assistant .n8n-boy-message-content {
          background: ${theme.assistantMessage};
          color: ${theme.assistantMessageText};
          border: 1px solid ${theme.border};
        }

        .n8n-boy-message-meta {
          font-size: 10px;
          color: ${theme.textDim};
          padding: 0 8px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .n8n-boy-agent-badge {
          background: ${theme.accent};
          color: ${theme.background};
          padding: 1px 6px;
          border-radius: 3px;
          font-size: 9px;
          font-weight: 500;
          text-transform: uppercase;
        }

        .n8n-boy-input-container {
          padding: 16px;
          border-top: 1px solid ${theme.border};
          background: ${theme.inputBg};
        }

        .n8n-boy-input-wrapper {
          display: flex;
          gap: 8px;
          align-items: flex-end;
        }

        .n8n-boy-input {
          flex: 1;
          background: ${theme.background};
          border: 1px solid ${theme.border};
          border-radius: 8px;
          padding: 12px;
          color: ${theme.text};
          font-family: inherit;
          font-size: 13px;
          resize: none;
          max-height: 120px;
          min-height: 44px;
          outline: none;
          transition: border-color 0.2s ease;
        }

        .n8n-boy-input:focus {
          border-color: ${theme.accent};
          box-shadow: 0 0 0 2px ${theme.accentGlow};
        }

        .n8n-boy-input::placeholder {
          color: ${theme.textDim};
        }

        .n8n-boy-send-btn {
          background: ${theme.accent};
          color: ${theme.background};
          border: none;
          border-radius: 8px;
          padding: 12px 16px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .n8n-boy-send-btn:hover:not(:disabled) {
          background: ${theme.accentHover};
          transform: translateY(-1px);
        }

        .n8n-boy-send-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
        }

        .n8n-boy-typing-indicator {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 16px;
          background: ${theme.assistantMessage};
          border: 1px solid ${theme.border};
          border-radius: 12px;
          max-width: 85%;
          color: ${theme.assistantMessageText};
          font-size: 13px;
        }

        .n8n-boy-typing-dots {
          display: flex;
          gap: 4px;
        }

        .n8n-boy-typing-dot {
          width: 6px;
          height: 6px;
          background: ${theme.accent};
          border-radius: 50%;
          animation: n8nBoyTyping 1.4s infinite both;
        }

        .n8n-boy-typing-dot:nth-child(2) { animation-delay: 0.2s; }
        .n8n-boy-typing-dot:nth-child(3) { animation-delay: 0.4s; }

        @keyframes n8nBoyTyping {
          0%, 60%, 100% {
            transform: translateY(0);
            opacity: 0.4;
          }
          30% {
            transform: translateY(-10px);
            opacity: 1;
          }
        }

        .n8n-boy-error-message {
          background: rgba(255, 69, 58, 0.1);
          border: 1px solid rgba(255, 69, 58, 0.3);
          color: #ff453a;
          padding: 12px 16px;
          border-radius: 8px;
          font-size: 13px;
          margin: 8px 0;
        }

        .n8n-boy-provider-status {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 9px;
          color: ${theme.textDim};
        }

        .n8n-boy-status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: ${theme.accent};
        }

        .n8n-boy-status-dot.offline {
          background: #ff453a;
        }

        /* Theme-specific scrollbar */
        .n8n-boy-messages::-webkit-scrollbar {
          width: 6px;
        }

        .n8n-boy-messages::-webkit-scrollbar-track {
          background: ${theme.background};
        }

        .n8n-boy-messages::-webkit-scrollbar-thumb {
          background: ${theme.border};
          border-radius: 3px;
        }

        .n8n-boy-messages::-webkit-scrollbar-thumb:hover {
          background: ${theme.accent};
        }

        /* Responsive adjustments */
        @media (max-width: 480px) {
          .n8n-boy-chat-container {
            width: calc(100vw - 40px);
            height: calc(100vh - 140px);
            right: 20px;
            left: 20px;
          }
        }
      `;
    }

    getThemeStyles() {
      const themes = {
        matrix: {
          primary: '#000000',
          background: '#000000',
          headerBg: '#0d1117',
          inputBg: '#0d1117',
          border: '#00ff41',
          text: '#00ff41',
          textDim: '#00cc33',
          accent: '#00ff41',
          accentHover: '#66ff66',
          accentGlow: 'rgba(0, 255, 65, 0.3)',
          userMessage: '#00ff41',
          userMessageText: '#000000',
          assistantMessage: '#0d1117',
          assistantMessageText: '#00ff41',
          shadow: 'rgba(0, 255, 65, 0.3)',
          shadowHover: 'rgba(0, 255, 65, 0.5)',
          hover: 'rgba(0, 255, 65, 0.1)'
        },
        dark: {
          primary: '#1a1a1a',
          background: '#1a1a1a',
          headerBg: '#2a2a2a',
          inputBg: '#2a2a2a',
          border: '#444444',
          text: '#ffffff',
          textDim: '#888888',
          accent: '#007aff',
          accentHover: '#0051d5',
          accentGlow: 'rgba(0, 122, 255, 0.3)',
          userMessage: '#007aff',
          userMessageText: '#ffffff',
          assistantMessage: '#2a2a2a',
          assistantMessageText: '#ffffff',
          shadow: 'rgba(0, 0, 0, 0.5)',
          shadowHover: 'rgba(0, 0, 0, 0.7)',
          hover: 'rgba(255, 255, 255, 0.1)'
        },
        light: {
          primary: '#ffffff',
          background: '#ffffff',
          headerBg: '#f5f5f5',
          inputBg: '#f5f5f5',
          border: '#e0e0e0',
          text: '#000000',
          textDim: '#666666',
          accent: '#007aff',
          accentHover: '#0051d5',
          accentGlow: 'rgba(0, 122, 255, 0.3)',
          userMessage: '#007aff',
          userMessageText: '#ffffff',
          assistantMessage: '#f5f5f5',
          assistantMessageText: '#000000',
          shadow: 'rgba(0, 0, 0, 0.2)',
          shadowHover: 'rgba(0, 0, 0, 0.3)',
          hover: 'rgba(0, 0, 0, 0.05)'
        }
      };
      return themes[this.theme] || themes.matrix;
    }

    createFAB() {
      this.fab = document.createElement('div');
      this.fab.className = 'n8n-boy-fab';
      this.fab.innerHTML = '🤖';
      this.fab.title = 'Ask n8n boy';
      
      this.fab.addEventListener('click', () => {
        this.toggleChat();
      });

      document.body.appendChild(this.fab);
    }

    createChatBox() {
      this.container = document.createElement('div');
      this.container.className = 'n8n-boy-chat-container';
      
      this.container.innerHTML = `
        <div class="n8n-boy-chat-header">
          <div class="n8n-boy-chat-title">
            🤖 n8n boy
            <span class="n8n-boy-model-indicator" id="n8n-boy-model-indicator">loading...</span>
          </div>
          <div class="n8n-boy-provider-status">
            <span class="n8n-boy-status-dot" id="n8n-boy-status-dot"></span>
            <span id="n8n-boy-provider-name">connecting...</span>
          </div>
          <button class="n8n-boy-close-btn" id="n8n-boy-close-btn">×</button>
        </div>
        <div class="n8n-boy-messages" id="n8n-boy-messages">
          <div class="n8n-boy-message assistant">
            <div class="n8n-boy-message-content">
              Hi! I'm your n8n automation assistant. I can help you with workflows, troubleshooting, and integrations. What can I help you with today?
            </div>
            <div class="n8n-boy-message-meta">
              <span class="n8n-boy-agent-badge">general</span>
              <span>just now</span>
            </div>
          </div>
        </div>
        <div class="n8n-boy-input-container">
          <div class="n8n-boy-input-wrapper">
            <textarea class="n8n-boy-input" id="n8n-boy-input" 
                      placeholder="Ask about n8n workflows, nodes, integrations..." 
                      rows="1"></textarea>
            <button class="n8n-boy-send-btn" id="n8n-boy-send-btn">
              <span>Send</span>
            </button>
          </div>
        </div>
      `;

      this.messagesContainer = this.container.querySelector('#n8n-boy-messages');
      this.inputField = this.container.querySelector('#n8n-boy-input');
      this.modelIndicator = this.container.querySelector('#n8n-boy-model-indicator');

      this.setupEventListeners();
      document.body.appendChild(this.container);
    }

    setupEventListeners() {
      // Close button
      const closeBtn = this.container.querySelector('#n8n-boy-close-btn');
      closeBtn.addEventListener('click', () => {
        this.toggleChat();
      });

      // Send button
      const sendBtn = this.container.querySelector('#n8n-boy-send-btn');
      sendBtn.addEventListener('click', () => {
        this.sendMessage();
      });

      // Input field
      this.inputField.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          this.sendMessage();
        }
      });

      // Auto-resize textarea
      this.inputField.addEventListener('input', () => {
        this.inputField.style.height = 'auto';
        this.inputField.style.height = Math.min(this.inputField.scrollHeight, 120) + 'px';
      });

      // Click outside to close
      document.addEventListener('click', (e) => {
        if (chatState.isOpen && 
            !this.container.contains(e.target) && 
            !this.fab.contains(e.target)) {
          this.toggleChat();
        }
      });
    }

    toggleChat() {
      chatState.isOpen = !chatState.isOpen;
      this.container.style.display = chatState.isOpen ? 'flex' : 'none';
      
      if (chatState.isOpen) {
        this.inputField.focus();
        this.updateProviderStatus();
      }
    }

    async sendMessage() {
      const message = this.inputField.value.trim();
      if (!message || chatState.isStreaming) return;

      // Add user message to UI
      this.addMessage('user', message);
      this.inputField.value = '';
      this.inputField.style.height = 'auto';

      // Add to conversation history
      chatState.currentConversation.push({
        role: 'user',
        content: message
      });

      try {
        performanceMonitor.startTimer('message_processing');

        // Show typing indicator
        const typingId = this.showTypingIndicator();

        // Route to appropriate agent
        const context = this.getContextualInfo();
        const routing = await orchestrator.routeRequest(message, context);

        // Process with selected agent
        const response = await routing.agent.processRequest(message, context);

        // Remove typing indicator
        this.removeTypingIndicator(typingId);

        // Add assistant response
        const content = response.choices[0].message.content;
        this.addMessage('assistant', content, routing.agentType);

        // Add to conversation history
        chatState.currentConversation.push({
          role: 'assistant',
          content: content
        });

        performanceMonitor.endTimer('message_processing');

      } catch (error) {
        this.removeTypingIndicator();
        this.showError(`Sorry, I encountered an error: ${error.message}`);
        console.error('[n8n Boy] Message processing error:', error);
      }
    }

    addMessage(role, content, agentType = null) {
      const messageDiv = document.createElement('div');
      messageDiv.className = `n8n-boy-message ${role}`;
      
      const timestamp = new Date().toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      });

      let agentBadge = '';
      if (role === 'assistant' && agentType) {
        agentBadge = `<span class="n8n-boy-agent-badge">${agentType}</span>`;
      }

      messageDiv.innerHTML = `
        <div class="n8n-boy-message-content">${this.formatMessage(content)}</div>
        <div class="n8n-boy-message-meta">
          ${agentBadge}
          <span>${timestamp}</span>
        </div>
      `;

      this.messagesContainer.appendChild(messageDiv);
      this.scrollToBottom();
    }

    formatMessage(content) {
      // Basic markdown-like formatting
      return content
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`(.*?)`/g, '<code style="background: rgba(0,0,0,0.1); padding: 2px 4px; border-radius: 3px;">$1</code>')
        .replace(/\n/g, '<br>');
    }

    showTypingIndicator() {
      const typingId = Date.now();
      const typingDiv = document.createElement('div');
      typingDiv.className = 'n8n-boy-message assistant';
      typingDiv.id = `typing-${typingId}`;
      
      typingDiv.innerHTML = `
        <div class="n8n-boy-typing-indicator">
          <span>n8n boy is thinking</span>
          <div class="n8n-boy-typing-dots">
            <div class="n8n-boy-typing-dot"></div>
            <div class="n8n-boy-typing-dot"></div>
            <div class="n8n-boy-typing-dot"></div>
          </div>
        </div>
      `;

      this.messagesContainer.appendChild(typingDiv);
      this.scrollToBottom();
      return typingId;
    }

    removeTypingIndicator(typingId = null) {
      if (typingId) {
        const indicator = document.getElementById(`typing-${typingId}`);
        if (indicator) indicator.remove();
      } else {
        // Remove all typing indicators
        const indicators = this.messagesContainer.querySelectorAll('[id^="typing-"]');
        indicators.forEach(indicator => indicator.remove());
      }
    }

    showError(message) {
      const errorDiv = document.createElement('div');
      errorDiv.className = 'n8n-boy-error-message';
      errorDiv.textContent = message;
      
      this.messagesContainer.appendChild(errorDiv);
      this.scrollToBottom();

      // Auto-remove after 5 seconds
      setTimeout(() => {
        if (errorDiv.parentNode) {
          errorDiv.remove();
        }
      }, 5000);
    }

    scrollToBottom() {
      this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    }

    updateModelIndicator() {
      if (!this.modelIndicator) return;

      const model = extensionConfig.selectedModel;
      const provider = providerClient.getProviderForModel(model);
      
      let displayName = model;
      if (model.includes('/')) {
        displayName = model.split('/').pop();
      }
      
      this.modelIndicator.textContent = displayName;
      this.modelIndicator.title = `Provider: ${provider}\nModel: ${model}`;
    }

    updateProviderStatus() {
      const statusDot = document.getElementById('n8n-boy-status-dot');
      const providerName = document.getElementById('n8n-boy-provider-name');
      
      if (!statusDot || !providerName) return;

      const provider = providerClient.getProviderForModel(extensionConfig.selectedModel);
      const isConnected = this.checkProviderConnection(provider);
      
      statusDot.className = `n8n-boy-status-dot ${isConnected ? '' : 'offline'}`;
      providerName.textContent = provider === 'ollama' ? 'ollama' : 'openrouter';
    }

    checkProviderConnection(provider) {
      if (provider === 'ollama') {
        // For Ollama, we assume it's connected if model is selected
        // Real connection testing is done during configuration
        return !!extensionConfig.ollamaModel;
      } else {
        // For OpenRouter, check if API key is configured
        return !!extensionConfig.openrouterApiKey;
      }
    }

    updateTheme(newTheme) {
      this.theme = newTheme;
      const existingStyles = document.getElementById('n8n-boy-chat-styles');
      if (existingStyles) {
        existingStyles.textContent = this.getChatStyles();
      }
    }

    getContextualInfo() {
      const url = window.location.href;
      const title = document.title;
      const isN8nPage = url.includes('n8n') || title.toLowerCase().includes('n8n');
      
      return {
        url: url,
        title: title,
        isN8nPage: isN8nPage,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        conversationLength: chatState.currentConversation.length
      };
    }
  }

  // Notification system
  class NotificationSystem {
    constructor() {
      this.notifications = new Map();
      this.theme = extensionConfig.connectionTheme;
    }

    show(message, options = {}) {
      const id = Date.now();
      const notification = this.createNotification(message, options);
      
      document.body.appendChild(notification);
      this.notifications.set(id, notification);

      // Auto-remove after duration
      const duration = options.duration || 3000;
      setTimeout(() => {
        this.remove(id);
      }, duration);

      return id;
    }

    createNotification(message, options) {
      const notification = document.createElement('div');
      notification.className = 'n8n-boy-hacker-notification';
      
      const theme = this.getNotificationTheme();
      
      notification.innerHTML = `
        <div class="content">
          <div class="icon">${options.icon || '🤖'}</div>
          <div class="text">
            <div class="typing-text">${message}</div>
            ${options.warning ? `<div class="warning-text">${options.warning}</div>` : ''}
          </div>
        </div>
      `;

      // Apply theme styles
      Object.assign(notification.style, theme);

      // Position notification
      this.positionNotification(notification);

      return notification;
    }

    getNotificationTheme() {
      // Uses the hacker-notification.css styles
      return {
        position: 'fixed',
        top: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: '999999'
      };
    }

    positionNotification(notification) {
      // Stack notifications if multiple exist
      const existingCount = this.notifications.size;
      const offset = existingCount * 80; // 80px spacing between notifications
      
      notification.style.top = `${20 + offset}px`;
    }

    remove(id) {
      const notification = this.notifications.get(id);
      if (notification && notification.parentNode) {
        notification.style.animation = 'slideOutFade 0.3s ease-out forwards';
        setTimeout(() => {
          if (notification.parentNode) {
            notification.remove();
          }
        }, 300);
        this.notifications.delete(id);
      }
    }

    updateTheme(newTheme) {
      this.theme = newTheme;
      // Theme update for notifications would be handled by CSS classes
    }
  }

  // Connection theme manager
  class ConnectionThemeManager {
    constructor() {
      this.theme = extensionConfig.connectionTheme;
      this.effects = new Map();
    }

    showConnectionEffect(duration = 2000) {
      if (this.theme === 'disabled') return;

      const effectId = Date.now();
      const effect = this.createEffect();
      
      if (effect) {
        document.body.appendChild(effect);
        this.effects.set(effectId, effect);

        setTimeout(() => {
          this.removeEffect(effectId);
        }, duration);
      }
    }

    createEffect() {
      switch (this.theme) {
        case 'matrix':
          return this.createMatrixEffect();
        case 'quantum':
          return this.createQuantumEffect();
        case 'dottrail':
          return this.createDotTrailEffect();
        default:
          return null;
      }
    }

    createMatrixEffect() {
      const container = document.createElement('div');
      container.className = 'n8n-boy-matrix-effect';
      container.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        pointer-events: none;
        z-index: 999997;
        overflow: hidden;
      `;

      // Create falling matrix characters
      for (let i = 0; i < 20; i++) {
        const char = document.createElement('div');
        char.textContent = String.fromCharCode(0x30A0 + Math.floor(Math.random() * 96));
        char.style.cssText = `
          position: absolute;
          color: #00ff41;
          font-family: monospace;
          font-size: 20px;
          left: ${Math.random() * 100}%;
          animation: matrixFall 2s linear;
          opacity: 0.7;
        `;
        container.appendChild(char);
      }

      // Add matrix fall animation
      if (!document.getElementById('n8n-boy-matrix-styles')) {
        const style = document.createElement('style');
        style.id = 'n8n-boy-matrix-styles';
        style.textContent = `
          @keyframes matrixFall {
            0% { 
              transform: translateY(-100px); 
              opacity: 0; 
            }
            10% { 
              opacity: 0.7; 
            }
            90% { 
              opacity: 0.7; 
            }
            100% { 
              transform: translateY(100vh); 
              opacity: 0; 
            }
          }
        `;
        document.head.appendChild(style);
      }

      return container;
    }

    createQuantumEffect() {
      const container = document.createElement('div');
      container.className = 'n8n-boy-quantum-effect';
      container.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 200px;
        height: 200px;
        pointer-events: none;
        z-index: 999997;
      `;

      // Create quantum particles
      for (let i = 0; i < 12; i++) {
        const particle = document.createElement('div');
        const hue = (i * 30) % 360;
        particle.style.cssText = `
          position: absolute;
          width: 6px;
          height: 6px;
          background: hsl(${hue}, 70%, 60%);
          border-radius: 50%;
          animation: quantumOrbit 2s ease-in-out;
          animation-delay: ${i * 0.1}s;
          box-shadow: 0 0 10px hsl(${hue}, 70%, 60%);
        `;
        container.appendChild(particle);
      }

      // Add quantum animation
      if (!document.getElementById('n8n-boy-quantum-styles')) {
        const style = document.createElement('style');
        style.id = 'n8n-boy-quantum-styles';
        style.textContent = `
          @keyframes quantumOrbit {
            0% { 
              transform: rotate(0deg) translateX(80px) rotate(0deg); 
              opacity: 0; 
            }
            50% { 
              opacity: 1; 
            }
            100% { 
              transform: rotate(360deg) translateX(80px) rotate(-360deg); 
              opacity: 0; 
            }
          }
        `;
        document.head.appendChild(style);
      }

      return container;
    }

    createDotTrailEffect() {
      const container = document.createElement('div');
      container.className = 'n8n-boy-dottrail-effect';
      container.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        pointer-events: none;
        z-index: 999997;
        overflow: hidden;
      `;

      // Create moving dots
      for (let i = 0; i < 8; i++) {
        const dot = document.createElement('div');
        dot.style.cssText = `
          position: absolute;
          width: 8px;
          height: 8px;
          background: #8B5CF6;
          border-radius: 50%;
          animation: dotTrail 2s ease-in-out;
          animation-delay: ${i * 0.2}s;
          box-shadow: 0 0 8px #8B5CF6;
        `;
        container.appendChild(dot);
      }

      // Add dot trail animation
      if (!document.getElementById('n8n-boy-dottrail-styles')) {
        const style = document.createElement('style');
        style.id = 'n8n-boy-dottrail-styles';
        style.textContent = `
          @keyframes dotTrail {
            0% { 
              left: -20px; 
              top: 50%; 
              opacity: 0; 
            }
            25% { 
              opacity: 1; 
            }
            75% { 
              opacity: 1; 
            }
            100% { 
              left: calc(100vw + 20px); 
              top: 50%; 
              opacity: 0; 
            }
          }
        `;
        document.head.appendChild(style);
      }

      return container;
    }

    removeEffect(effectId) {
      const effect = this.effects.get(effectId);
      if (effect && effect.parentNode) {
        effect.style.opacity = '0';
        effect.style.transition = 'opacity 0.5s ease-out';
        setTimeout(() => {
          if (effect.parentNode) {
            effect.remove();
          }
        }, 500);
        this.effects.delete(effectId);
      }
    }

    updateTheme(newTheme) {
      this.theme = newTheme;
    }
  }

  // Initialize components
  const chatUI = new ChatUI();
  const notificationSystem = new NotificationSystem();
  const connectionThemeManager = new ConnectionThemeManager();

  // Load configuration from storage
  async function loadConfiguration() {
    try {
      const result = await new Promise((resolve) => {
        chrome.storage.sync.get([
          'selectedModel',
          'selectedProvider', 
          'connectionTheme',
          'fabChatTheme',
          'openrouterApiKey',
          'ollamaBaseUrl',
          'ollamaModel'
        ], resolve);
      });

      extensionConfig = {
        ...extensionConfig,
        selectedModel: result.selectedModel || extensionConfig.selectedModel,
        selectedProvider: result.selectedProvider || extensionConfig.selectedProvider,
        connectionTheme: result.connectionTheme || extensionConfig.connectionTheme,
        fabChatTheme: result.fabChatTheme || extensionConfig.fabChatTheme,
        openrouterApiKey: result.openrouterApiKey || null,
        ollamaBaseUrl: result.ollamaBaseUrl || extensionConfig.ollamaBaseUrl,
        ollamaModel: result.ollamaModel || extensionConfig.ollamaModel
      };

      console.log('[n8n Boy] Configuration loaded:', {
        ...extensionConfig,
        openrouterApiKey: '***'
      });

    } catch (error) {
      console.error('[n8n Boy] Error loading configuration:', error);
    }
  }

  // Message handlers for popup communication
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    switch (request.action) {
      case 'updateModelIndicator':
        loadConfiguration().then(() => {
          chatUI.updateModelIndicator();
          chatUI.updateProviderStatus();
        });
        break;

      case 'updateConnectionTheme':
        extensionConfig.connectionTheme = request.theme;
        connectionThemeManager.updateTheme(request.theme);
        notificationSystem.updateTheme(request.theme);
        break;

      case 'updateUITheme':
        extensionConfig.fabChatTheme = request.theme;
        chatUI.updateTheme(request.theme);
        break;

      case 'openChatWithText':
        if (!chatState.isOpen) {
          chatUI.toggleChat();
        }
        if (request.text) {
          chatUI.inputField.value = request.text;
          chatUI.inputField.focus();
        }
        break;

      case 'streamChunk':
        handleStreamChunk(request.data);
        break;

      case 'streamComplete':
        handleStreamComplete();
        break;

      case 'streamError':
        handleStreamError(request.error);
        break;
    }
  });

  // Stream handling functions
  function handleStreamChunk(data) {
    if (!chatState.isStreaming) return;

    const content = data.choices[0]?.delta?.content || '';
    if (content) {
      chatState.streamBuffer += content;
      updateStreamingMessage(chatState.streamBuffer);
    }
  }

  function handleStreamComplete() {
    if (!chatState.isStreaming) return;

    chatState.isStreaming = false;
    finalizeStreamingMessage();
    chatState.streamBuffer = '';
  }

  function handleStreamError(error) {
    if (!chatState.isStreaming) return;

    chatState.isStreaming = false;
    chatUI.removeTypingIndicator();
    chatUI.showError(`Streaming error: ${error}`);
    chatState.streamBuffer = '';
  }

  function updateStreamingMessage(content) {
    // Update the streaming message in real-time
    let streamingMessage = document.getElementById('streaming-message');
    if (!streamingMessage) {
      streamingMessage = document.createElement('div');
      streamingMessage.id = 'streaming-message';
      streamingMessage.className = 'n8n-boy-message assistant';
      streamingMessage.innerHTML = `
        <div class="n8n-boy-message-content">${chatUI.formatMessage(content)}</div>
      `;
      chatUI.messagesContainer.appendChild(streamingMessage);
    } else {
      streamingMessage.querySelector('.n8n-boy-message-content').innerHTML = 
        chatUI.formatMessage(content);
    }
    chatUI.scrollToBottom();
  }

  function finalizeStreamingMessage() {
    const streamingMessage = document.getElementById('streaming-message');
    if (streamingMessage) {
      streamingMessage.removeAttribute('id');
      
      // Add metadata
      const timestamp = new Date().toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
      
      const metaDiv = document.createElement('div');
      metaDiv.className = 'n8n-boy-message-meta';
      metaDiv.innerHTML = `
        <span class="n8n-boy-agent-badge">assistant</span>
        <span>${timestamp}</span>
      `;
      streamingMessage.appendChild(metaDiv);

      // Add to conversation history
      chatState.currentConversation.push({
        role: 'assistant',
        content: chatState.streamBuffer
      });
    }
  }

  // Initialize the extension
  async function initialize() {
    try {
      performanceMonitor.startTimer('initialization');

      await loadConfiguration();
      chatUI.init();

      // Show connection effect on first load
      setTimeout(() => {
        connectionThemeManager.showConnectionEffect();
      }, 1000);

      // Welcome notification
      notificationSystem.show('n8n boy is ready to help!', {
        icon: '🤖',
        duration: 2000
      });

      performanceMonitor.endTimer('initialization');
      console.log('[n8n Boy] Extension initialized successfully');

    } catch (error) {
      console.error('[n8n Boy] Initialization error:', error);
      notificationSystem.show('n8n boy initialization failed', {
        icon: '⚠️',
        warning: 'Some features may not work properly'
      });
    }
  }

  // Start initialization when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize);
  } else {
    initialize();
  }

  // Cleanup on page unload
  window.addEventListener('beforeunload', () => {
    // Cancel any pending requests
    if (chatState.pendingRequest) {
      chatState.pendingRequest.abort();
    }
    
    // Clear any active effects
    connectionThemeManager.effects.forEach((effect, id) => {
      connectionThemeManager.removeEffect(id);
    });
  });

})();
