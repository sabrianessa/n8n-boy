# Overview

The n8n boy Chrome Extension is an AI-powered browser extension that enhances n8n workflow automation by providing intelligent assistance and multi-provider LLM integration. The extension features a Matrix-themed UI and supports both cloud-based (OpenRouter) and local (Ollama) AI model providers, enabling users to interact with various language models directly within their browser while working on n8n automations.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Browser Extension Architecture
The extension follows Chrome Extension Manifest V3 architecture with three main components:
- **Background Service Worker** (`background.js`): Handles API communications, CORS bypass, and manages provider configurations with caching
- **Content Script** (`content.js`): Injected into web pages to provide chat interface and workflow assistance
- **Popup Interface** (`popup.html/js`): Configuration UI for API keys, model selection, and provider settings

## Multi-Provider LLM System
The extension implements a unified provider abstraction supporting:
- **OpenRouter Integration**: Cloud-based access to multiple LLM providers (Anthropic, OpenAI, DeepSeek, Gemini, etc.)
- **Ollama Integration**: Local model inference via localhost:11434 for privacy-focused users
- **Provider Registry**: Centralized configuration system with capability detection (chat, streaming, JSON mode, embeddings)

## State Management
- **Chrome Storage API**: Persistent configuration storage for API keys, selected models, and user preferences
- **In-Memory Caching**: Background worker maintains API configuration cache with 5-minute refresh intervals
- **Chat State**: Conversation history and streaming state management within content script

## Security & Brand Protection
- **Commercial Licensing**: Proprietary software with usage restrictions and license key validation
- **Brand Protection**: Obfuscated branding system with Base64 encoding to prevent easy modification
- **CORS Handling**: All external API calls routed through background service worker to avoid browser CORS restrictions

## UI/UX Design System
- **Matrix Terminal Theme**: Consistent dark theme with green accent colors (`#00ff41`)
- **Responsive Components**: Modular CSS with CSS custom properties for theming
- **Performance Monitoring**: Built-in performance metrics tracking for optimization

# External Dependencies

## AI Service Providers
- **OpenRouter API** (`openrouter.ai/api/v1/chat/completions`): Cloud-based multi-provider LLM access
- **Ollama** (`localhost:11434`): Local model inference server for privacy-focused AI interactions

## Font Services
- **Google Fonts**: IBM Plex Mono font family for consistent terminal aesthetic across the extension

## Browser APIs
- **Chrome Extension APIs**: Manifest V3 permissions for storage, active tab access, context menus, and host permissions
- **Chrome Storage API**: Configuration persistence and synchronization across devices
- **Chrome Runtime Messaging**: Communication between content scripts, background worker, and popup

## Development Tools
- **JavaScript ES6+**: Modern JavaScript features with IIFE wrapping for compatibility
- **CSS Custom Properties**: Theme system with CSS variables for consistent styling
- **Chrome DevTools**: Extension debugging and performance monitoring

## File Assets
- **Custom Structures**: JSON configuration files for n8n workflow templates and AI agent presets
- **Extension Icons**: Multi-resolution PNG icons (16x16 to 128x128) for various Chrome UI contexts