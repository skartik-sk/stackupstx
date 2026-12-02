# StackUp 🚀

## AI-Powered Smart Contract Development Platform for Stacks

StackUp is the ultimate AI-powered development platform for Stacks blockchain smart contracts. Generate, test, deploy, and distribute complete Clarity smart contract projects with just a few clicks. Support for multiple AI providers (OpenAI, Google Gemini, Anthropic Claude) with automatic fallbacks and free tier options.

![StackUp Banner](https://img.shields.io/badge/StackUp-AI%20Smart%20Contracts-purple)
![License](https://img.shields.io/badge/license-MIT-blue)
![Version](https://img.shields.io/badge/version-1.0.0-green)
![AI Providers](https://img.shields.io/badge/AI-OpenAI%20%7C%20Gemini%20%7C%20Claude-blue)

## ✨ Features

### 🤖 AI-Powered Contract Generation
- Generate Clarity smart contracts from natural language descriptions
- Pre-built templates for common contract types (tokens, NFTs, DAOs, etc.)
- AI-assisted code improvements and optimizations

### 📝 Advanced Code Editor
- Monaco-based editor with full Clarity syntax highlighting
- Auto-completion and intelligent code suggestions
- Real-time syntax validation and error detection
- Integrated contract documentation

### 🧪 Automated Testing
- AI-generated comprehensive test suites
- One-click test execution with detailed results
- Coverage analysis and vulnerability detection
- Integration with Clarinet SDK

### 🚀 Seamless Deployment
- Deploy to Stacks testnet or mainnet with one click
- Wallet integration for secure transaction signing
- Fee estimation and optimization
- Real-time deployment status tracking

### 📦 NPM Package Generation
- Auto-generate TypeScript SDKs for deployed contracts
- Ready-to-use React hooks and components
- Full type safety and IntelliSense support
- Instant npm package creation with documentation

### 📊 Contract Monitoring
- Real-time transaction monitoring
- Performance analytics and usage statistics
- Event tracking and notifications
- Historical data visualization

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- OpenAI API key for AI features
- Stacks wallet (Hiro Wallet recommended)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/codeclarity.git
cd codeclarity
```

2. Install dependencies:
```bash
npm install --legacy-peer-deps
```

3. Set up environment variables:
```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your API keys:
```env
OPENAI_API_KEY=your_openai_api_key_here
NEXT_PUBLIC_STACKS_NETWORK=testnet
NEXT_PUBLIC_STACKS_API_URL=https://api.testnet.hiro.so
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## 📖 Usage Guide

### 1. Generate a Contract

1. Navigate to the **Generate** tab
2. Enter a contract name (e.g., `my-token`)
3. Describe your contract requirements in natural language
4. Click "Generate Contract" to create the Clarity code
5. Or use Quick Templates for common contract types

### 2. Edit and Customize

1. Switch to the **Edit** tab to view generated code
2. Use the Monaco editor to make modifications
3. Syntax highlighting and validation help ensure code quality
4. Save your changes at any time

### 3. Test Your Contract

1. Click "Run Tests" or navigate to the **Test** tab
2. AI automatically generates comprehensive test cases
3. View detailed test results with pass/fail status
4. Fix any issues before deployment

### 4. Deploy to Stacks

1. Go to the **Deploy** tab
2. Connect your Stacks wallet
3. Select network (testnet or mainnet)
4. Review deployment details and fees
5. Sign the transaction to deploy

### 5. Generate NPM Package

After deployment:
1. Click "Download NPM Package"
2. Receive a complete TypeScript SDK
3. Install in your frontend: `npm install @codeclarity/your-contract`
4. Use the generated hooks and components

### 6. Monitor Activity

1. Visit the **Monitor** tab
2. Track real-time transactions
3. View analytics and usage patterns
4. Set up alerts for contract events

## 🏗️ Architecture

```
codeclarity/
├── app/
│   ├── api/              # API routes
│   │   ├── generate/     # AI generation endpoints
│   │   ├── test/         # Testing endpoints
│   │   ├── deploy/       # Deployment endpoints
│   │   └── monitor/      # Monitoring endpoints
│   ├── components/       # React components
│   │   ├── editor/       # Monaco editor integration
│   │   ├── wallet/       # Wallet connection
│   │   └── ui/           # UI components
│   ├── lib/              # Core libraries
│   │   ├── ai-service.ts # AI integration
│   │   ├── deploy-service.ts
│   │   ├── test-service.ts
│   │   └── contract-parser.ts
│   ├── store/            # Zustand state management
│   └── types/            # TypeScript definitions
└── public/               # Static assets
```

## 🔧 API Reference

### Generate Contract
```typescript
POST /api/generate
{
  "prompt": "Create a fungible token with minting",
  "contractType": "fungible-token",
  "action": "generate"
}
```

### Run Tests
```typescript
POST /api/test
{
  "contractCode": "...",
  "action": "run"
}
```

### Deploy Contract
```typescript
POST /api/deploy
{
  "action": "deploy",
  "contractName": "my-token",
  "contractCode": "...",
  "network": "testnet",
  "senderKey": "..."
}
```

## 🎯 Example Contracts

### Simple Token
```clarity
;; Simple fungible token
(define-fungible-token my-token)

(define-public (mint (amount uint) (recipient principal))
  (ft-mint? my-token amount recipient))

(define-public (transfer (amount uint) (recipient principal))
  (ft-transfer? my-token amount tx-sender recipient))
```

### NFT Collection
```clarity
;; NFT collection contract
(define-non-fungible-token my-nft uint)

(define-public (mint (token-id uint) (recipient principal))
  (nft-mint? my-nft token-id recipient))

(define-public (transfer (token-id uint) (recipient principal))
  (nft-transfer? my-nft token-id tx-sender recipient))
```

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Stacks Foundation](https://stacks.org) for the blockchain infrastructure
- [Hiro Systems](https://hiro.so) for developer tools and APIs
- [OpenAI](https://openai.com) for AI capabilities
- The Clarity community for language support

## 📞 Support

- Documentation: [docs.codeclarity.dev](https://docs.codeclarity.dev)
- Discord: [Join our community](https://discord.gg/codeclarity)
- Twitter: [@CodeClarityDev](https://twitter.com/codeclaritydev)
- Email: support@codeclarity.dev

## 🚀 Roadmap

- [ ] Multi-contract project support
- [ ] Visual contract builder
- [ ] Gas optimization analyzer
- [ ] Security audit integration
- [ ] Contract upgrade management
- [ ] Team collaboration features
- [ ] CI/CD pipeline integration
- [ ] Contract marketplace

---

Built with ❤️ for the Stacks ecosystem
