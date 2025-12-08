# Context MCP Server

Context-aware guidance for AI assistants via Model Context Protocol.

## Overview

Provides just-in-time, context-specific guidance to AI assistants as developers move through their workflow.

## Installation

```bash
npm install
npm run build
```

## Usage

```bash
npm start -- --base-path ~/.context_mcp
```

## Development

```bash
# Build
npm run build

# Watch mode
npm run watch

# Run tests
npm test

# Test with coverage
npm test:coverage

# Lint
npm run lint

# Format
npm run format
```

## Project Structure

```
src/
├── services/       # Core services (ContextLoader, GuidanceManager, etc.)
├── tools/          # MCP tool implementations
├── resources/      # MCP resource implementations
├── types/          # TypeScript type definitions
└── utils/          # Utility functions

tests/
├── unit/           # Unit tests
└── integration/    # Integration tests
```

## Documentation

- [Design Document](doc/design.md)
- [Implementation Plan](doc/implementation_plan.md)
- [Project Overview](doc/overview.md)

## License

ISC
