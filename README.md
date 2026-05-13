# LLM Console

A polished dark-themed LLM endpoint testing dashboard inspired by Devora's LLM Console interface and workflow.

## Purpose

LLM Console is a lightweight developer console for configuring, testing, and validating LLM API endpoints from one interface. It helps developers and AI platform operators verify whether a provider base URL, model ID, and API key are working before integrating them into an app or automation system.

## Features

- Devora-inspired dark UI
- Provider quick sync presets
- Custom OpenAI-compatible endpoint testing
- API key input with masked preview
- Prompt editor
- Runtime endpoint preview
- Raw JSON response viewer
- Local browser configuration storage
- Cloudflare/VPS friendly Vite config

## Supported Provider Presets

- Devora
- OpenAI
- Gemini OpenAI-compatible endpoint
- Fireworks
- xAI
- Groq
- Anthropic
- Blink
- OpenRouter
- DeepSeek

## Request Structure

The console builds a chat completion request using this shape:

```json
{
  "model": "gpt-4o",
  "messages": [
    {
      "role": "user",
      "content": "Reply with one short sentence: LLM console is online."
    }
  ],
  "max_tokens": 120,
  "temperature": 0.2
}
```

The final endpoint is generated as:

```txt
{baseUrl}/chat/completions
```

Example:

```txt
https://api.groq.com/openai/v1/chat/completions
```

Authorization header:

```txt
Authorization: Bearer YOUR_API_KEY
```

## High-Level Structure

```txt
LLM Console
│
├── Frontend UI
│   ├── Hero Header
│   ├── Provider Quick Sync
│   ├── Endpoint Configuration Form
│   ├── Runtime Preview
│   └── Result Viewer
│
├── Browser Storage
│   └── localStorage
│       ├── baseUrl
│       ├── model
│       └── apiKey
│
└── External LLM Providers
    ├── OpenAI
    ├── Groq
    ├── DeepSeek
    ├── OpenRouter
    ├── Fireworks
    ├── Gemini
    ├── xAI
    ├── Devora Proxy
    └── Custom OpenAI-compatible endpoint
```

## Request Flow

```txt
User
 │
 │ selects provider or enters custom endpoint
 ▼
LLM Console UI
 │
 │ builds endpoint: {baseUrl}/chat/completions
 │ builds payload: model + messages + max_tokens + temperature
 │ attaches Authorization: Bearer API_KEY
 ▼
LLM Provider API
 │
 │ returns success or error response
 ▼
LLM Console Result Viewer
 ├── status code
 ├── latency
 ├── raw JSON
 └── provider error if failed
```

## Project Structure

```txt
src/
├── App.tsx        # Provider presets, state, localStorage, request tester, UI
├── App.css        # Devora-inspired dark UI and responsive layout
├── index.css      # Global theme and base styles
└── main.tsx       # React entrypoint

vite.config.ts     # Vite React config with public tunnel allowed hosts
```

## Development

```bash
npm install
npm run dev -- --host 0.0.0.0
```

## Build

```bash
npm run build
```

## Credits

This project is inspired by the Devora LLM Console interface and workflow.

Original reference:
https://devora.my.id/llm-console

Devora is a unified platform for organizing, automating, and managing connected tools and services.

This project is not an official Devora product.

## Notes

This project stores configuration in the browser's localStorage. Do not commit real API keys or secrets.
