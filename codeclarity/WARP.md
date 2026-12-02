# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

CodeClarity is an AI-powered smart contract development platform for the Stacks blockchain. It provides a comprehensive web-based IDE for generating, editing, testing, and deploying Clarity smart contracts using AI assistance.

### Key Technologies
- **Next.js 15** with React 19 and App Router architecture
- **TypeScript** with strict type checking
- **Tailwind CSS 4** for styling
- **Monaco Editor** for code editing with custom Clarity language support
- **Zustand** for state management
- **Multiple AI providers** (OpenAI, Google Gemini, Anthropic Claude)
- **Stacks SDK** for blockchain interactions
- **Clarinet SDK** for testing smart contracts

## Development Commands

### Core Development
```bash
# Install dependencies (use legacy-peer-deps for compatibility)
npm install --legacy-peer-deps

# Run development server with Turbopack
npm run dev

# Build for production with Turbopack
npm run build

# Start production server
npm run start

# Run linting
npm run lint
```

### Environment Setup
Create `.env.local` with required API keys:
```env
OPENAI_API_KEY=your_openai_api_key_here
NEXT_PUBLIC_STACKS_NETWORK=testnet
NEXT_PUBLIC_STACKS_API_URL=https://api.testnet.hiro.so
```

## Architecture Overview

### Application Structure
The app follows Next.js App Router patterns with a clear separation of concerns:

```
app/
├── api/                    # API route handlers
│   ├── generate/          # AI contract generation
│   ├── test/             # Contract testing
│   └── deploy/           # Contract deployment
├── components/           # React components
│   ├── editor/          # Monaco editor integration
│   └── wallet/          # Stacks wallet integration
├── lib/                 # Core business logic
│   ├── ai-service.ts    # AI integration layer
│   ├── test-service.ts  # Testing functionality
│   ├── deploy-service.ts # Deployment functionality
│   └── clarity-language.ts # Monaco Clarity language definition
├── store/               # Zustand state management
├── types/               # TypeScript type definitions
└── page.tsx             # Main application interface
```

### Core Data Flow
1. **Generation**: User prompts → AI service → Generated Clarity code
2. **Editing**: Monaco editor with custom Clarity syntax highlighting
3. **Testing**: Contract code → Test generation → Clarinet SDK execution
4. **Deployment**: Contract code → Stacks transaction → Blockchain deployment

### State Management
The app uses Zustand for client-side state management with a single store (`app/store/useStore.ts`) managing:
- Contract code and metadata
- Test results and execution state
- Deployment status and transactions
- UI state (active tabs, loading states)

### AI Integration
The AI service layer (`app/lib/ai-service.ts`) abstracts multiple AI providers and provides specialized functions:
- `generateContract()` - Creates new Clarity contracts from natural language
- `explainContract()` - Provides contract explanations
- `improveContract()` - Enhances existing contracts
- `generateTests()` - Creates comprehensive test suites

## Key Components

### Monaco Editor Integration
The `ClarityEditor` component provides:
- Custom Clarity language definition with syntax highlighting
- Auto-completion for Clarity keywords and built-ins
- Custom dark theme optimized for Clarity
- Real-time syntax validation

### Stacks Wallet Integration
The `WalletProvider` component handles:
- Wallet connection and authentication
- Transaction signing for deployments
- Network selection (testnet/mainnet)

### API Route Patterns
All API routes follow a consistent pattern:
- Accept JSON payloads with `action` parameter
- Return standardized response format with `success` boolean
- Include comprehensive error handling with detailed error messages
- Support multiple actions per endpoint (generate, explain, improve)

## Development Guidelines

### Code Style
- Use TypeScript strict mode with comprehensive type definitions
- Follow Next.js App Router conventions
- Use descriptive variable names, especially for Clarity-specific concepts
- Implement proper error boundaries and loading states

### AI Integration Best Practices
- Always validate AI-generated code before execution
- Implement fallbacks for AI service failures
- Use appropriate temperature settings (0.7 for generation, 0.5 for explanation)
- Extract code blocks from AI responses using regex patterns

### Stacks-Specific Considerations
- Always validate contract names (alphanumeric with hyphens, start with letter)
- Implement proper fee estimation for deployments
- Handle both testnet and mainnet configurations
- Follow Clarity best practices in generated code

### Testing Strategy
The platform includes mock testing for development, but production implementation should:
- Use Clarinet SDK for actual contract testing
- Generate comprehensive test suites covering edge cases
- Implement proper test reporting and coverage analysis
- Support both unit and integration testing patterns

## Common Development Tasks

### Adding New AI Features
1. Extend the AI service with new functions
2. Add corresponding API routes
3. Update the UI to consume new endpoints
4. Add proper error handling and loading states

### Modifying Contract Templates
1. Update the quick templates in the generate tab
2. Enhance the AI system prompts for better generation
3. Test generated contracts thoroughly
4. Update documentation and examples

### Extending Blockchain Integration
1. Update the deploy service with new functionality
2. Add proper transaction status monitoring
3. Implement additional Stacks SDK features
4. Test on both testnet and mainnet environments

## Environment Configuration

### Required Environment Variables
- `OPENAI_API_KEY` - OpenAI API access for AI features
- `NEXT_PUBLIC_STACKS_NETWORK` - Network selection (testnet/mainnet)
- `NEXT_PUBLIC_STACKS_API_URL` - Stacks API endpoint

### Development vs Production
- Development uses mock testing and simplified deployment flows
- Production should implement full Clarinet SDK integration
- Production requires proper wallet integration and transaction signing
- Production needs comprehensive error handling and user feedback

## AI Integration Notes

The platform is designed to work with multiple AI providers. The current implementation uses OpenAI GPT-4, but the architecture supports:
- Google Gemini for alternative text generation
- Anthropic Claude for enhanced reasoning
- Local AI models for privacy-sensitive deployments

When working with AI-generated Clarity code, always:
- Validate syntax and security best practices
- Test thoroughly before deployment
- Implement proper access controls and error handling
- Follow SIP standards when applicable
