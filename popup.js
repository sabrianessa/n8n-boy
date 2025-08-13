// Chrome Extension Popup Script - IIFE Wrapped for Compatibility
(function() {
  'use strict';

// Configuration is now loaded from centralized location
// The LLM_CONFIG and helper functions are loaded via script tag in popup.html

// Dynamic Brand Protection System
// Generates brand content via obfuscated JavaScript to prevent easy HTML modification
const BRAND_PROTECTION = {
  // Encrypted brand data (Base64 encoded to hide from casual inspection)
  data: {
    title: 'bjhuIGJveQ==', // 'n8n boy'
    subtitle: 'WW91ciBuOG4gaGVscGVyLg==', // 'Your n8n helper.'
    altText: 'bjhuIGJveQ==', // 'n8n boy'
    copyright: 'qSAyMDI1IEtlbiBLYWkuIEFsbCByaWdodHMgcmVzZXJ2ZWQu', // '© 2025 Ken Kai. All rights reserved.'
    author: 'S2VuIEthaQ==', // 'Ken Kai'
    website: 'aHR0cHM6Ly9rZW5rYWlzLmNvbQ==', // 'https://kenkais.com'
    community: 'aHR0cHM6Ly93d3cuc2tvb2wuY29tL2tlbmthaS9hYm91dA==', // 'https://www.skool.com/kenkai/about'
    pageTitle: 'bjhuIGJveQ==', // 'n8n boy'
  },

  // Decoy data to confuse reverse engineers
  decoy: {
    title: 'V29ya2Zsb3cgSGVscGVy', // 'Workflow Helper'
    subtitle: 'WW91ciBhdXRvbWF0aW9uIGFzc2lzdGFudA==', // 'Your automation assistant'
    author: 'RGV2ZWxvcGVy', // 'Developer'
  },

  // Apply brand content to DOM elements
  applyBranding() {
    try {
      setTimeout(() => this.executeBrandingOperations(), 200);
    } catch (error) {
      console.warn('Brand protection: Error applying branding', error);
      this.applyFallbackBranding();
    }
  },

  // Execute all branding operations in sequence
  executeBrandingOperations() {
    const operations = [
      () => this.setPageTitle(),
      () => this.setBrandTitle(),
      () => this.setBrandSubtitle(),
      () => this.setLogoAltText(),
      () => this.setAuthorLinks(),
      () => this.setCommunityLinks(),
    ];

    operations.forEach(operation => {
      try {
        operation();
      } catch (error) {
        console.warn('Brand protection: Error in operation', error);
      }
    });
  },

  setPageTitle() {
    document.title = atob(this.data.pageTitle);
  },

  setBrandTitle() {
    const titleElement = document.querySelector('.brand-title');
    if (titleElement) {
      titleElement.classList.add('n8n-boy-opacity-0');
      titleElement.textContent = atob(this.data.title);
      setTimeout(() => {
        titleElement.classList.add('n8n-boy-transition-opacity-0-3s-ease');
        titleElement.classList.add('n8n-boy-opacity-1');
      }, 50);
    }
  },

  setBrandSubtitle() {
    const subtitleElement = document.querySelector('.brand-subtitle');
    if (subtitleElement) {
      subtitleElement.classList.add('n8n-boy-opacity-0');
      subtitleElement.textContent = atob(this.data.subtitle);
      setTimeout(() => {
        subtitleElement.classList.add('n8n-boy-transition-opacity-0-3s-ease');
        subtitleElement.classList.add('n8n-boy-opacity-1');
      }, 100);
    }
  },

  setLogoAltText() {
    const logoElement = document.querySelector('.logo');
    if (logoElement) {
      logoElement.alt = atob(this.data.altText);
    }
  },

  setAuthorLinks() {
    const authorLinks = document.querySelectorAll('a[href*="kenkais"]');
    authorLinks.forEach((link, index) => {
      link.classList.add('n8n-boy-opacity-0');
      link.textContent = atob(this.data.author);
      link.href = atob(this.data.website);
      setTimeout(() => {
        link.classList.add('n8n-boy-transition-opacity-0-3s-ease');
        link.classList.add('n8n-boy-opacity-1');
      }, 250 + (index * 50));
    });
  },

  setCommunityLinks() {
    const communityLinks = document.querySelectorAll('a[href*="skool"]');
    communityLinks.forEach(link => {
      link.href = atob(this.data.community);
    });
  },

  // Fallback branding if decoding fails
  applyFallbackBranding() {
    this.setFallbackTitle();
    this.setFallbackSubtitle();
  },

  setFallbackTitle() {
    const titleElement = document.querySelector('.brand-title');
    if (titleElement && !titleElement.textContent.trim()) {
      titleElement.textContent = 'Extension';
    }
  },

  setFallbackSubtitle() {
    const subtitleElement = document.querySelector('.brand-subtitle');
    if (subtitleElement && !subtitleElement.textContent.trim()) {
      subtitleElement.textContent = 'Helper tool';
    }
  },

  // Initialize brand protection
  init() {
    // Apply branding immediately if DOM is ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        this.applyBranding();
      });
    } else {
      this.applyBranding();
    }
  },
};

// Animation utility functions
const animations = {
  // Smooth element entrance
  fadeInUp: (element, delay = 0) => {
    element.classList.add('n8n-boy-opacity-0');
    element.classList.add('n8n-boy-transform-translatey-20px');

    setTimeout(() => {
      element.classList.add('n8n-boy-transition-all-0-6s-cubic-bezier-0-175-0-885-0-32-1-275');
      element.classList.add('n8n-boy-opacity-1');
      element.classList.add('n8n-boy-transform-translatey-0');
    }, delay);
  },

  // Button loading state
  setLoading: (button, isLoading) => {
    if (isLoading) {
      button.classList.add('loading');
      button.disabled = true;
    } else {
      button.classList.remove('loading');
      button.disabled = false;
    }
  },

  // Ripple effect
  createRipple: (element, event) => {
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const _x = event.clientX - rect.left - size / 2;
    const _y = event.clientY - rect.top - size / 2;

    const ripple = document.createElement('div');
    ripple.classList.add('n8n-boy-css-text-position-absolute-border-radius-50-background-rgba-255-255-255-0-3-transform-scale-0-animation-ripple-0-6s-linear-left-x-px-top-y-px-width-size-px-height-size-px-pointer-events-none');

    element.classList.add('n8n-boy-position-relative');
    element.classList.add('n8n-boy-overflow-hidden');
    element.appendChild(ripple);

    setTimeout(() => ripple.remove(), 600);
  },

  // Shake animation for errors
  shake: (element) => {
    element.classList.add('n8n-boy-animation-shake-0-5s-ease-in-out');
    setTimeout(() => {
      element.classList.add('n8n-boy-reset-animation');
    }, 500);
  },
};

// Add CSS for ripple animation
const style = document.createElement('style');
style.textContent = `
  @keyframes ripple {
    to {
      transform: scale(4);
      opacity: 0;
    }
  }

  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
    20%, 40%, 60%, 80% { transform: translateX(5px); }
  }
`;
document.head.appendChild(style);

// Enhanced form validation
class FormValidator {
  constructor() {
    this.rules = {};
  }

  addRule(fieldName, validator, errorMessage) {
    this.rules[fieldName] = { validator, errorMessage };
  }

  validate(formData) {
    const errors = [];

    for (const [fieldName, rule] of Object.entries(this.rules)) {
      const value = formData[fieldName];
      if (!rule.validator(value)) {
        errors.push({
          field: fieldName,
          message: rule.errorMessage,
        });
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

// Chrome API Utilities
const chromeUtils = {
  isAvailable() {
    try {
      return !!(chrome && chrome.storage && chrome.storage.sync && chrome.runtime && chrome.runtime.id);
    } catch (error) {
      return false;
    }
  },

  isContextValid() {
    try {
      return !!(chrome && chrome.runtime && chrome.runtime.id && !chrome.runtime.lastError);
    } catch (error) {
      return false;
    }
  },

  async get(keys) {
    if (!this.isAvailable()) {
      throw new Error('Extension context invalidated. Please reload the extension.');
    }
    return new Promise((resolve, reject) => {
      try {
        chrome.storage.sync.get(keys, (result) => {
          if (chrome.runtime.lastError) {
            reject(new Error(`Storage error: ${chrome.runtime.lastError.message}`));
          } else {
            resolve(result);
          }
        });
      } catch (error) {
        reject(new Error('Extension context invalidated. Please reload the extension.'));
      }
    });
  },

  async set(data) {
    if (!this.isAvailable()) {
      throw new Error('Extension context invalidated. Please reload the extension.');
    }
    return new Promise((resolve, reject) => {
      try {
        chrome.storage.sync.set(data, () => {
          if (chrome.runtime.lastError) {
            reject(new Error(`Storage error: ${chrome.runtime.lastError.message}`));
          } else {
            resolve(true);
          }
        });
      } catch (error) {
        reject(new Error('Extension context invalidated. Please reload the extension.'));
      }
    });
  },

  sendMessage(message, callback) {
    if (!this.isContextValid()) {
      if (callback) callback({ success: false, error: 'Extension context invalidated' });
      return;
    }
    
    try {
      chrome.runtime.sendMessage(message, (response) => {
        if (chrome.runtime.lastError) {
          console.error('Runtime error:', chrome.runtime.lastError.message);
          if (callback) callback({ success: false, error: chrome.runtime.lastError.message });
        } else {
          if (callback) callback(response);
        }
      });
    } catch (error) {
      if (callback) callback({ success: false, error: 'Extension context invalidated' });
    }
  },

  sendMessageToActiveTab(message) {
    if (!this.isContextValid() || !chrome.tabs) {
      return;
    }
    try {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
          chrome.tabs.sendMessage(tabs[0].id, message, () => {
            // Silently handle errors - content script may not be loaded
          });
        }
      });
    } catch (error) {
      console.warn('Failed to send message to active tab:', error);
    }
  },
};

// Storage Manager - handles all Chrome storage operations
class _StorageManager {
  async loadApiKey() {
    const result = await chromeUtils.get(['openrouterApiKey']);
    return result.openrouterApiKey || '';
  }

  async saveApiKey(apiKey, model) {
    return await chromeUtils.set({
      selectedModel: model,
      openrouterApiKey: apiKey,
    });
  }

  async loadSettings() {
    const result = await chromeUtils.get([
      'selectedModel', 
      'selectedProvider',
      'connectionTheme', 
      'fabChatTheme',
      'ollamaBaseUrl',
      'ollamaModel'
    ]);
    return {
      selectedModel: result.selectedModel || LLM_CONFIG.defaultModel,
      selectedProvider: result.selectedProvider || LLM_CONFIG.defaultProvider,
      connectionTheme: result.connectionTheme || 'matrix',
      fabChatTheme: result.fabChatTheme || 'matrix',
      ollamaBaseUrl: result.ollamaBaseUrl || LLM_CONFIG.ollama.defaultBaseUrl,
      ollamaModel: result.ollamaModel || LLM_CONFIG.ollama.defaultModel,
    };
  }

  async saveModelSelection(model) {
    const modelConfig = LLM_CONFIG.models[model];
    const modelId = modelConfig ? modelConfig.id : model;
    return await chromeUtils.set({ selectedModel: modelId });
  }

  async saveProviderSelection(provider) {
    return await chromeUtils.set({ selectedProvider: provider });
  }

  async saveOllamaSettings(baseUrl, model) {
    return await chromeUtils.set({ 
      ollamaBaseUrl: baseUrl,
      ollamaModel: model,
      selectedProvider: 'ollama',
      selectedModel: `ollama/${model}`
    });
  }

  async saveTheme(theme, storageKey) {
    return await chromeUtils.set({ [storageKey]: theme });
  }

  refreshBackgroundCache() {
    chromeUtils.sendMessage({
      action: 'refreshApiKeyCache',
    }, (_response) => {
      if (chrome.runtime && chrome.runtime.lastError) {
        console.warn('Failed to refresh background cache:', chrome.runtime.lastError.message);
      }
    });
  }

  notifyModelIndicatorUpdate() {
    chromeUtils.sendMessageToActiveTab({
      action: 'updateModelIndicator',
    });
  }

  sendMessageToContentScript(message) {
    chromeUtils.sendMessageToActiveTab(message);
  }
}

// Ollama Manager - handles Ollama-specific operations
class _OllamaManager {
  constructor(storageManager) {
    this.storageManager = storageManager;
  }

  async testConnection(baseUrl) {
    try {
      const response = await chromeUtils.sendMessage({
        action: 'testOllamaConnection',
        baseUrl: baseUrl
      });
      
      return new Promise((resolve) => {
        chrome.runtime.sendMessage({
          action: 'testOllamaConnection',
          baseUrl: baseUrl
        }, (response) => {
          resolve(response || { success: false, error: 'No response from background script' });
        });
      });
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getModels(baseUrl) {
    try {
      return new Promise((resolve) => {
        chrome.runtime.sendMessage({
          action: 'getOllamaModels',
          baseUrl: baseUrl
        }, (response) => {
          resolve(response || { success: false, error: 'No response from background script', models: [] });
        });
      });
    } catch (error) {
      return { success: false, error: error.message, models: [] };
    }
  }

  async refreshModels(baseUrl) {
    const result = await this.getModels(baseUrl);
    if (result.success && result.models) {
      window.updateOllamaModels(result.models);
      this.updateModelSelect(result.models);
      return { success: true, models: result.models };
    }
    return result;
  }

  updateModelSelect(models) {
    const select = document.getElementById('ollama-model-select');
    if (!select) return;

    select.innerHTML = '';
    
    if (models.length === 0) {
      const option = document.createElement('option');
      option.value = '';
      option.textContent = 'No models available';
      option.disabled = true;
      select.appendChild(option);
      return;
    }

    models.forEach(model => {
      const option = document.createElement('option');
      option.value = model.name;
      option.textContent = `${model.name} (${this.formatSize(model.size)})`;
      select.appendChild(option);
    });
  }

  formatSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  updateConnectionStatus(isConnected, serverInfo = null) {
    const badge = document.getElementById('ollama-status-badge');
    const serverStatus = document.getElementById('ollama-server-status');
    const modelCount = document.getElementById('ollama-model-count');

    if (!badge) return;

    if (isConnected) {
      badge.textContent = 'Connected';
      badge.className = 'status-badge connected';
      
      if (serverStatus) {
        serverStatus.textContent = 'Online';
        serverStatus.style.color = 'var(--success-green)';
      }
    } else {
      badge.textContent = 'Offline';
      badge.className = 'status-badge disconnected';
      
      if (serverStatus) {
        serverStatus.textContent = 'Offline';
        serverStatus.style.color = 'var(--error-red)';
      }
    }

    if (modelCount && serverInfo && serverInfo.modelCount !== undefined) {
      modelCount.textContent = serverInfo.modelCount.toString();
    }
  }
}

// Theme Manager - handles theme switching and messaging
class _ThemeManager {
  constructor(storageManager) {
    this.storageManager = storageManager;
  }

  async handleThemeChange(theme) {
    const success = await this.storageManager.saveTheme(theme, 'connectionTheme');
    if (success) {
      this.storageManager.sendMessageToContentScript({
        action: 'updateConnectionTheme',
        theme: theme,
      });
    }
    return success;
  }

  async handleUIThemeChange(theme) {
    const success = await this.storageManager.saveTheme(theme, 'fabChatTheme');
    if (success) {
      this.storageManager.sendMessageToContentScript({
        action: 'updateUITheme',
        theme: theme,
      });
    }
    return success;
  }

  applyThemeSettings(settings, themeOptions, uiThemeOptions) {
    // Set the connection theme selection
    themeOptions.forEach(option => {
      if (option.value === settings.connectionTheme) {
        option.checked = true;
      }
    });

    // Set the UI theme selection
    uiThemeOptions.forEach(option => {
      if (option.value === settings.fabChatTheme) {
        option.checked = true;
      }
    });
  }
}

// Validation utilities
const validationUtils = {
  isValidApiKey(apiKey) {
    if (!apiKey || apiKey.trim() === '') {
      return false;
    }
    return apiKey.startsWith(LLM_CONFIG.providers.openrouter.keyPrefix) && 
           apiKey.length >= LLM_CONFIG.providers.openrouter.keyMinLength;
  },

  isValidOllamaUrl(url) {
    return window.validateOllamaUrl && window.validateOllamaUrl(url);
  },

  async verifyApiKey(apiKey) {
    try {
      const response = await fetch('https://openrouter.ai/api/v1/key', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      });
      return response.ok;
    } catch (error) {
      console.error('Error verifying API key:', error);
      return false;
    }
  },

  showValidationFeedback(element, isValid) {
    element.classList.remove('n8n-boy-border-color-var-error-500', 'n8n-boy-border-color-var-success-500', 'n8n-boy-reset-border');

    if (isValid === null) {
      element.classList.add('n8n-boy-reset-border');
    } else if (isValid) {
      element.classList.add('n8n-boy-border-color-var-success-500');
    } else {
      element.classList.add('n8n-boy-border-color-var-error-500');
    }
  },

  showTemporaryError(element, message) {
    const originalPlaceholder = element.placeholder;
    element.value = '';
    element.placeholder = message;
    element.classList.add('n8n-boy-border-color-var-error-500');

    setTimeout(() => {
      element.placeholder = originalPlaceholder;
      element.classList.remove('n8n-boy-border-color-var-error-500');
    }, 3000);
  },
};

// Validation Pipeline - extends FormValidator with API verification
class _ValidationPipeline {
  constructor() {
    this.validator = new FormValidator();
    this.setupValidationRules();
  }

  setupValidationRules() {
    this.validator.addRule('apiKey', validationUtils.isValidApiKey, 'Invalid API key format');
    this.validator.addRule('ollamaUrl', validationUtils.isValidOllamaUrl, 'Invalid Ollama URL format');
  }

  async validateOpenRouterConfig(apiKey) {
    const basicValidation = this.validator.validate({ apiKey });
    
    if (!basicValidation.isValid) {
      return basicValidation;
    }

    // Additional API verification
    const isVerified = await validationUtils.verifyApiKey(apiKey);
    if (!isVerified) {
      return {
        isValid: false,
        errors: [{ field: 'apiKey', message: 'API key verification failed' }],
      };
    }

    return { isValid: true, errors: [] };
  }

  async validateOllamaConfig(baseUrl) {
    const basicValidation = this.validator.validate({ ollamaUrl: baseUrl });
    
    if (!basicValidation.isValid) {
      return basicValidation;
    }

    // Test connection to Ollama server
    return new Promise((resolve) => {
      chrome.runtime.sendMessage({
        action: 'testOllamaConnection',
        baseUrl: baseUrl
      }, (response) => {
        if (response && response.success) {
          resolve({ isValid: true, errors: [] });
        } else {
          resolve({
            isValid: false,
            errors: [{ field: 'ollamaUrl', message: response?.error || 'Connection failed' }],
          });
        }
      });
    });
  }
}

// UI Controller - manages the popup interface
class _UIController {
  constructor(storageManager, ollamaManager, themeManager, validationPipeline) {
    this.storageManager = storageManager;
    this.ollamaManager = ollamaManager;
    this.themeManager = themeManager;
    this.validationPipeline = validationPipeline;
    this.currentProvider = 'openrouter';
  }

  async init() {
    await this.loadSettings();
    this.setupEventListeners();
    this.setupFloatingLabels();
    await this.initializeProvider();
  }

  async loadSettings() {
    try {
      const settings = await this.storageManager.loadSettings();
      const apiKey = await this.storageManager.loadApiKey();

      // Set current provider
      this.currentProvider = settings.selectedProvider || 'openrouter';
      this.switchProvider(this.currentProvider);

      // Load OpenRouter settings
      const apiKeyInput = document.getElementById('api-key');
      const modelSelect = document.getElementById('model-select');
      
      if (apiKeyInput && apiKey) {
        apiKeyInput.value = apiKey;
        this.updateFloatingLabel(apiKeyInput);
      }

      if (modelSelect && settings.selectedModel) {
        modelSelect.value = settings.selectedModel;
      }

      // Load Ollama settings
      const ollamaUrlInput = document.getElementById('ollama-url');
      const ollamaModelSelect = document.getElementById('ollama-model-select');

      if (ollamaUrlInput && settings.ollamaBaseUrl) {
        ollamaUrlInput.value = settings.ollamaBaseUrl;
        this.updateFloatingLabel(ollamaUrlInput);
      }

      if (ollamaModelSelect && settings.ollamaModel) {
        ollamaModelSelect.value = settings.ollamaModel;
      }

      // Load theme settings
      const themeOptions = document.querySelectorAll('input[name="connectionTheme"]');
      const uiThemeOptions = document.querySelectorAll('input[name="fabChatTheme"]');
      this.themeManager.applyThemeSettings(settings, themeOptions, uiThemeOptions);

      // Update connection status
      this.updateConnectionStatus();

    } catch (error) {
      console.error('Error loading settings:', error);
    }
  }

  async initializeProvider() {
    if (this.currentProvider === 'ollama') {
      const ollamaUrl = document.getElementById('ollama-url')?.value || LLM_CONFIG.ollama.defaultBaseUrl;
      await this.testOllamaConnection(ollamaUrl);
    }
  }

  switchProvider(provider) {
    this.currentProvider = provider;

    // Update provider tabs
    const tabs = document.querySelectorAll('.provider-tab');
    tabs.forEach(tab => {
      tab.classList.toggle('active', tab.dataset.provider === provider);
    });

    // Show/hide configuration sections
    const openrouterConfig = document.getElementById('openrouter-config');
    const ollamaConfig = document.getElementById('ollama-config');

    if (openrouterConfig && ollamaConfig) {
      openrouterConfig.style.display = provider === 'openrouter' ? 'block' : 'none';
      ollamaConfig.style.display = provider === 'ollama' ? 'block' : 'none';
    }

    // Save provider selection
    this.storageManager.saveProviderSelection(provider);
  }

  setupEventListeners() {
    // Provider switching
    const providerTabs = document.querySelectorAll('.provider-tab');
    providerTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        this.switchProvider(tab.dataset.provider);
      });
    });

    // OpenRouter configuration
    const saveButton = document.getElementById('save-key');
    const apiKeyInput = document.getElementById('api-key');
    const modelSelect = document.getElementById('model-select');
    const toggleVisibility = document.getElementById('toggle-visibility');

    if (saveButton) {
      saveButton.addEventListener('click', () => this.handleSaveOpenRouter());
    }

    if (apiKeyInput) {
      apiKeyInput.addEventListener('input', () => this.handleApiKeyInput());
    }

    if (modelSelect) {
      modelSelect.addEventListener('change', () => this.handleModelChange());
    }

    if (toggleVisibility) {
      toggleVisibility.addEventListener('click', () => this.togglePasswordVisibility());
    }

    // Ollama configuration
    const saveOllamaButton = document.getElementById('save-ollama');
    const refreshModelsButton = document.getElementById('refresh-models');
    const ollamaUrlInput = document.getElementById('ollama-url');
    const testConnectionIcon = document.getElementById('test-ollama-connection');

    if (saveOllamaButton) {
      saveOllamaButton.addEventListener('click', () => this.handleSaveOllama());
    }

    if (refreshModelsButton) {
      refreshModelsButton.addEventListener('click', () => this.handleRefreshModels());
    }

    if (ollamaUrlInput) {
      ollamaUrlInput.addEventListener('input', () => this.handleOllamaUrlInput());
    }

    if (testConnectionIcon) {
      testConnectionIcon.addEventListener('click', () => this.handleTestOllamaConnection());
    }

    // Theme switching
    const themeOptions = document.querySelectorAll('input[name="connectionTheme"]');
    const uiThemeOptions = document.querySelectorAll('input[name="fabChatTheme"]');

    themeOptions.forEach(option => {
      option.addEventListener('change', () => this.handleThemeChange(option.value));
    });

    uiThemeOptions.forEach(option => {
      option.addEventListener('change', () => this.handleUIThemeChange(option.value));
    });

    // Button animations
    document.querySelectorAll('.btn').forEach(button => {
      button.addEventListener('click', (e) => animations.createRipple(button, e));
    });
  }

  setupFloatingLabels() {
    const inputs = document.querySelectorAll('.input');
    inputs.forEach(input => {
      input.addEventListener('focus', () => this.handleInputFocus(input));
      input.addEventListener('blur', () => this.handleInputBlur(input));
      
      // Check if input has value on page load
      if (input.value) {
        this.updateFloatingLabel(input);
      }
    });
  }

  handleInputFocus(input) {
    const label = input.parentElement.querySelector('.floating-label');
    if (label) {
      label.classList.add('active');
    }
  }

  handleInputBlur(input) {
    const label = input.parentElement.querySelector('.floating-label');
    if (label && !input.value) {
      label.classList.remove('active');
    }
  }

  updateFloatingLabel(input) {
    const label = input.parentElement.querySelector('.floating-label');
    if (label) {
      label.classList.toggle('active', !!input.value);
    }
  }

  async handleSaveOpenRouter() {
    const saveButton = document.getElementById('save-key');
    const apiKeyInput = document.getElementById('api-key');
    const modelSelect = document.getElementById('model-select');

    if (!saveButton || !apiKeyInput || !modelSelect) return;

    const apiKey = apiKeyInput.value.trim();
    const selectedModel = modelSelect.value;

    animations.setLoading(saveButton, true);

    try {
      const validation = await this.validationPipeline.validateOpenRouterConfig(apiKey);
      
      if (!validation.isValid) {
        const errorMessage = validation.errors[0]?.message || 'Validation failed';
        validationUtils.showTemporaryError(apiKeyInput, errorMessage);
        animations.shake(apiKeyInput.parentElement);
        return;
      }

      const success = await this.storageManager.saveApiKey(apiKey, selectedModel);
      
      if (success) {
        this.storageManager.refreshBackgroundCache();
        this.storageManager.notifyModelIndicatorUpdate();
        this.updateConnectionStatus();
        this.showSuccessNotification('OpenRouter configuration saved!');
      } else {
        this.showErrorNotification('Failed to save configuration');
      }

    } catch (error) {
      console.error('Error saving OpenRouter config:', error);
      this.showErrorNotification('Error saving configuration');
    } finally {
      animations.setLoading(saveButton, false);
    }
  }

  async handleSaveOllama() {
    const saveButton = document.getElementById('save-ollama');
    const urlInput = document.getElementById('ollama-url');
    const modelSelect = document.getElementById('ollama-model-select');

    if (!saveButton || !urlInput || !modelSelect) return;

    const baseUrl = urlInput.value.trim();
    const selectedModel = modelSelect.value;

    if (!selectedModel) {
      this.showErrorNotification('Please select a model');
      return;
    }

    animations.setLoading(saveButton, true);

    try {
      const validation = await this.validationPipeline.validateOllamaConfig(baseUrl);
      
      if (!validation.isValid) {
        const errorMessage = validation.errors[0]?.message || 'Connection failed';
        validationUtils.showTemporaryError(urlInput, errorMessage);
        animations.shake(urlInput.parentElement);
        return;
      }

      const success = await this.storageManager.saveOllamaSettings(baseUrl, selectedModel);
      
      if (success) {
        this.storageManager.refreshBackgroundCache();
        this.storageManager.notifyModelIndicatorUpdate();
        this.updateConnectionStatus();
        this.showSuccessNotification('Ollama configuration saved!');
      } else {
        this.showErrorNotification('Failed to save configuration');
      }

    } catch (error) {
      console.error('Error saving Ollama config:', error);
      this.showErrorNotification('Error saving configuration');
    } finally {
      animations.setLoading(saveButton, false);
    }
  }

  async handleRefreshModels() {
    const refreshButton = document.getElementById('refresh-models');
    const urlInput = document.getElementById('ollama-url');

    if (!refreshButton || !urlInput) return;

    const baseUrl = urlInput.value.trim();
    animations.setLoading(refreshButton, true);

    try {
      const result = await this.ollamaManager.refreshModels(baseUrl);
      
      if (result.success) {
        const modelCount = result.models.length;
        this.showSuccessNotification(`Found ${modelCount} models`);
        
        // Update model count display
        const modelCountElement = document.getElementById('ollama-model-count');
        if (modelCountElement) {
          modelCountElement.textContent = modelCount.toString();
        }
      } else {
        this.showErrorNotification(result.error || 'Failed to refresh models');
      }

    } catch (error) {
      console.error('Error refreshing models:', error);
      this.showErrorNotification('Error refreshing models');
    } finally {
      animations.setLoading(refreshButton, false);
    }
  }

  async handleTestOllamaConnection() {
    const urlInput = document.getElementById('ollama-url');
    if (!urlInput) return;

    const baseUrl = urlInput.value.trim();
    await this.testOllamaConnection(baseUrl);
  }

  async testOllamaConnection(baseUrl) {
    const badge = document.getElementById('ollama-status-badge');
    if (badge) {
      badge.textContent = 'Checking...';
      badge.className = 'status-badge checking';
    }

    try {
      const result = await this.ollamaManager.testConnection(baseUrl);
      
      if (result.success) {
        this.ollamaManager.updateConnectionStatus(true, { modelCount: 0 });
        // Also refresh models to get count
        await this.ollamaManager.refreshModels(baseUrl);
      } else {
        this.ollamaManager.updateConnectionStatus(false);
        console.error('Ollama connection failed:', result.error);
      }

    } catch (error) {
      console.error('Error testing Ollama connection:', error);
      this.ollamaManager.updateConnectionStatus(false);
    }
  }

  handleApiKeyInput() {
    const apiKeyInput = document.getElementById('api-key');
    if (!apiKeyInput) return;

    const isValid = validationUtils.isValidApiKey(apiKeyInput.value);
    validationUtils.showValidationFeedback(apiKeyInput.parentElement, isValid);
  }

  handleOllamaUrlInput() {
    const urlInput = document.getElementById('ollama-url');
    if (!urlInput) return;

    const isValid = validationUtils.isValidOllamaUrl(urlInput.value);
    validationUtils.showValidationFeedback(urlInput.parentElement, isValid);
  }

  async handleModelChange() {
    const modelSelect = document.getElementById('model-select');
    if (!modelSelect) return;

    await this.storageManager.saveModelSelection(modelSelect.value);
    this.storageManager.notifyModelIndicatorUpdate();
  }

  async handleThemeChange(theme) {
    await this.themeManager.handleThemeChange(theme);
  }

  async handleUIThemeChange(theme) {
    await this.themeManager.handleUIThemeChange(theme);
  }

  togglePasswordVisibility() {
    const apiKeyInput = document.getElementById('api-key');
    const toggleIcon = document.getElementById('toggle-visibility');
    
    if (!apiKeyInput || !toggleIcon) return;

    const isPassword = apiKeyInput.type === 'password';
    apiKeyInput.type = isPassword ? 'text' : 'password';
    
    // Update icon (you can customize this based on your icon library)
    toggleIcon.innerHTML = isPassword
      ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>'
      : '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>';
  }

  updateConnectionStatus() {
    // Update OpenRouter status
    const openrouterBadge = document.getElementById('connection-status-badge');
    const apiKeyInput = document.getElementById('api-key');
    
    if (openrouterBadge && apiKeyInput) {
      const hasValidKey = validationUtils.isValidApiKey(apiKeyInput.value);
      
      if (hasValidKey) {
        openrouterBadge.textContent = 'Connected';
        openrouterBadge.className = 'status-badge connected';
      } else {
        openrouterBadge.textContent = 'Not Connected';
        openrouterBadge.className = 'status-badge disconnected';
      }
    }

    // Ollama status is updated separately by the OllamaManager
  }

  showSuccessNotification(message) {
    // You can customize this to show notifications in your preferred way
    console.log('Success:', message);
    // For now, just update the console - you might want to add a toast system
  }

  showErrorNotification(message) {
    // You can customize this to show notifications in your preferred way
    console.error('Error:', message);
    // For now, just update the console - you might want to add a toast system
  }
}

// Main Application Initialization
class _PopupApp {
  constructor() {
    this.storageManager = new _StorageManager();
    this.ollamaManager = new _OllamaManager(this.storageManager);
    this.themeManager = new _ThemeManager(this.storageManager);
    this.validationPipeline = new _ValidationPipeline();
    this.uiController = new _UIController(
      this.storageManager,
      this.ollamaManager,
      this.themeManager,
      this.validationPipeline
    );
  }

  async init() {
    BRAND_PROTECTION.init();
    await this.uiController.init();
  }
}

// Initialize the application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const app = new _PopupApp();
  app.init().catch(console.error);
});

})();
