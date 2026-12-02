# 🚀 Clarify Platform

**The Complete AI-Powered Smart Contract Development Platform for Stacks**

Generate, test, deploy, and distribute Clarity smart contracts with comprehensive AI assistance and ready-to-use UI components.

![Clarify Platform](https://img.shields.io/badge/Status-Ready%20to%20Deploy-brightgreen)
![Next.js](https://img.shields.io/badge/Next.js-15.5.2-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Tailwind](https://img.shields.io/badge/Tailwind-4.0-teal)

## ✨ Features

### 🤖 AI-Powered Development
- **Multi-Provider AI**: Supports OpenAI, Google Gemini, and Anthropic Claude
- **Natural Language Generation**: Describe contracts in plain English
- **Smart Fallbacks**: Automatically switches providers if one fails
- **Template Library**: Pre-built templates for common contract types

### 🏗️ Complete DevOps Pipeline
1. **Generate** → AI creates Clarity contracts from descriptions
2. **Edit** → Advanced code editor with syntax highlighting  
3. **Test** → Automated testing with comprehensive coverage
4. **Deploy** → One-click deployment to Stacks blockchain
5. **Monitor** → Real-time contract monitoring and analytics

### 📦 NPX Distribution System
- **Instant SDKs**: Generate complete TypeScript SDKs for deployed contracts
- **Ready-to-Use Components**: React hooks and UI components included
- **One Command Install**: `npx clarify-sdk install <package-id>`
- **Full Integration**: Everything users need to integrate contracts

### 🎨 Modern UI/UX
- **Glass Morphism Design**: Beautiful, professional interface
- **Framer Motion Animations**: Smooth, engaging interactions
- **Responsive Layout**: Works perfectly on all devices
- **Progress Tracking**: Real-time development progress with todo.txt integration

## 🚀 Quick Start

### 1. Installation

```bash
# Clone and enter the project
cd /path/to/clarify

# Install dependencies
npm install --legacy-peer-deps

# Copy environment template
cp .env.example .env.local
```

### 2. Get AI API Key (FREE)

Get a free Google Gemini API key:
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Add it to your `.env.local`:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Start Development

```bash
# Start the platform
npm run dev

# Build CLI tool (in separate terminal)
cd cli && npm run build && npm link
```

### 4. Open & Create

1. Open [http://localhost:3000](http://localhost:3000)
2. Go to **Generate** tab
3. Describe your contract: *"Create a fungible token with minting and burning"*
4. Watch AI generate complete Clarity code
5. Test → Deploy → Generate SDK

## 💡 Usage Examples

### Generate a Contract
```
"Create a DAO governance contract with proposal creation, voting mechanisms, 
and a 7-day voting period. Include member management and proposal execution."
```

### Deploy & Get SDK
1. Click **Deploy** → Connect wallet → Deploy to testnet
2. Click **Generate SDK** → Get package ID
3. In any project: `npx clarify-sdk install pkg_123456789`

### Integrate in Your App
```tsx
import { useMyContract } from '@clarify-generated/my-dao';

function MyComponent() {
  const { contract, createProposal, vote } = useMyContract();
  // Use your contract with full type safety!
}
```

## 🏗️ Architecture

### Core Services
- **AI Service**: Unified abstraction supporting multiple AI providers
- **Stacks Integration**: Complete blockchain deployment and monitoring
- **Test Engine**: Automated test generation and execution with Clarinet SDK
- **Package Generator**: Creates complete NPX-installable SDKs
- **Progress Tracker**: Todo.txt-based project management

### Modern Stack
- **Next.js 15** with App Router and React 19
- **TypeScript** with strict type checking
- **Tailwind CSS 4** with custom design system
- **Framer Motion** for smooth animations
- **Zustand** for state management
- **Monaco Editor** with custom Clarity language support

## 🎯 Key Differentiators

### ✨ **AI-First Approach**
- Works with any AI provider (Gemini, OpenAI, Claude)
- Intelligent fallbacks and provider selection
- Context-aware Stacks/Clarity generation

### 🔧 **End-to-End Solution**
- From natural language to deployed contract in minutes
- Automated testing with comprehensive coverage  
- Ready-to-use SDKs with React hooks
- NPX distribution like popular dev tools

### 📊 **Professional DevOps**
- Todo.txt integration for project management
- Real-time progress tracking and analysis
- Visual progress indicators and recommendations
- Production-ready deployment pipeline

## 📁 Project Structure

```
clarify/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API routes (generate, test, deploy)
│   │   ├── globals.css        # Tailwind + custom styles
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Main application
│   ├── components/            # React components
│   │   ├── ai/               # AI provider components
│   │   ├── contract/         # Contract generation
│   │   ├── deployment/       # Deployment interface
│   │   ├── editor/           # Code editor
│   │   ├── layout/           # Layout components
│   │   ├── monitor/          # Contract monitoring
│   │   ├── progress/         # Progress tracking
│   │   ├── testing/          # Test runner
│   │   └── ui/               # UI components
│   ├── hooks/                # React hooks
│   ├── lib/                  # Core business logic
│   ├── types/                # TypeScript definitions
│   └── utils/                # Utilities
├── cli/                      # NPX command tool
└── scripts/                  # Build and utility scripts
```

## 🔧 Development

### Available Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production  
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # Check TypeScript
npm run analyze      # Analyze project structure
```

### CLI Tool Development
```bash
cd cli
npm run build        # Build CLI
npm run dev          # Development mode
npm link            # Link for local testing
```

## 🚀 Deployment

### Platform Deployment
```bash
# Build the platform
npm run build

# Deploy to Vercel
vercel deploy

# Or deploy to any Node.js host
npm start
```

### CLI Tool Publication
```bash
cd cli
npm run build
npm publish  # Publish to NPM as 'clarify-sdk'
```

## 🤝 Contributing

We welcome contributions! The platform is designed to be:
- **Extensible**: Easy to add new AI providers
- **Modular**: Clean separation of concerns
- **Type-Safe**: Comprehensive TypeScript coverage
- **Tested**: Robust test coverage

## 📄 License

MIT License - see [LICENSE](LICENSE) for details

## 🙏 Acknowledgments

- [Stacks Foundation](https://stacks.org) - Blockchain infrastructure
- [Hiro Systems](https://hiro.so) - Developer tools and APIs  
- [Google](https://ai.google.dev) - Gemini AI API
- [OpenAI](https://openai.com) - GPT models
- [Anthropic](https://anthropic.com) - Claude AI

---

**Built with ❤️ for the Stacks ecosystem**

Ready to revolutionize smart contract development? Get started in 2 minutes! 🚀
