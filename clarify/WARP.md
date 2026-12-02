# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## 🚀 Project Status: **FULLY COMPLETE & READY TO DEPLOY**

**Clarify Platform** is a comprehensive AI-powered smart contract development platform for Stacks blockchain. All features are implemented and the app is ready for immediate deployment and use.

## ✅ **All Features Completed**

### 🤖 **AI Service Layer**
- **Multi-Provider Support**: OpenAI, Google Gemini, Anthropic Claude
- **Intelligent Fallbacks**: Automatic provider switching on failures  
- **Mock Generation**: Works without API keys for immediate testing
- **Context-Aware**: Specialized Clarity/Stacks prompting

### 🏗️ **Complete DevOps Pipeline** 
1. **Generate** - AI creates Clarity contracts from natural language
2. **Edit** - Advanced code editor with syntax highlighting
3. **Test** - Automated test generation and execution
4. **Deploy** - One-click deployment to Stacks blockchain  
5. **Monitor** - Real-time contract monitoring

### 📦 **NPX Distribution System**
- **SDK Generator**: Creates complete TypeScript SDKs
- **React Integration**: Ready-to-use hooks and components
- **CLI Tool**: `npx clarify-sdk install <package-id>`
- **Full Package**: Everything users need for integration

### 🎨 **Modern UI/UX**
- **Glass Morphism Design**: Beautiful, professional interface
- **Framer Motion**: Smooth animations throughout
- **Responsive**: Works on all devices
- **Progress Tracking**: Todo.txt integration

## 🚀 **Quick Start (2 Minutes)**

### 1. **Get Free API Key**
```bash
# Get free Gemini API key from: https://makersuite.google.com/app/apikey
```

### 2. **Deploy & Run**
```bash
cd /Users/singupallikartik/Developer/stacks/clarify

# Run deployment script
./scripts/deploy.sh

# Or manually:
npm install --legacy-peer-deps
cp .env.example .env.local
# Add GEMINI_API_KEY=your_key_here to .env.local
npm run dev
```

### 3. **Open & Use**
```bash
# Open http://localhost:3000
# Generate contract: "Create a fungible token with minting"
# Watch AI generate complete Clarity code
# Test → Deploy → Generate SDK
```

## 📁 **Project Architecture**

### **Core Structure**
```
clarify/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API endpoints (generate, test, deploy)
│   │   ├── layout.tsx         # Root layout with providers
│   │   ├── page.tsx           # Main application
│   │   └── globals.css        # Tailwind + custom styles
│   ├── components/            # React components
│   │   ├── contract/         # Contract generation UI
│   │   ├── editor/           # Code editor with Clarity support
│   │   ├── testing/          # Test runner interface
│   │   ├── deployment/       # Deployment interface
│   │   ├── monitor/          # Contract monitoring
│   │   ├── progress/         # Progress tracking panel
│   │   └── ai/               # AI provider selection
│   ├── hooks/                # React hooks (useAppStore)
│   ├── lib/                  # Core business logic
│   │   ├── ai-service-unified.ts        # AI abstraction
│   │   ├── stacks-deployment-service.ts # Blockchain integration
│   │   ├── test-service-enhanced.ts     # Testing with Clarinet
│   │   ├── package-generator.ts         # SDK generation
│   │   └── progress-tracker.ts          # Todo.txt integration
│   └── types/                # TypeScript definitions
└── cli/                      # NPX command tool
```

### **Key Technologies**
- **Next.js 15** with App Router and React 19
- **TypeScript 5** with strict type checking
- **Tailwind CSS 4** with custom design system
- **Framer Motion** for animations
- **Zustand** for state management
- **Monaco Editor** with Clarity language support

## 🔧 **Development Commands**

### **Core Development**
```bash
npm run dev          # Start development server (with Turbopack)
npm run build        # Build for production (with Turbopack)  
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # TypeScript validation
```

### **CLI Tool**
```bash
cd cli
npm run build        # Build CLI tool
npm link            # Link for local testing
npx clarify-sdk     # Test CLI commands
```

### **Testing & Analysis**
```bash
npm run analyze      # Project structure analysis
npm run generate-todo # Generate development todos
./scripts/deploy.sh  # Full deployment script
```

## 🎯 **How It Works**

### **1. Contract Generation**
- Users describe contracts in natural language
- AI generates complete Clarity code with proper syntax
- Templates available for common contract types (tokens, NFTs, DAOs)
- Mock generation works without API keys

### **2. Development Flow**
- **Generate** tab: AI creates contracts from descriptions
- **Edit** tab: Code editor with Clarity syntax highlighting  
- **Test** tab: Automated test generation and execution
- **Deploy** tab: One-click Stacks blockchain deployment
- **Monitor** tab: Real-time contract activity tracking

### **3. SDK Distribution**
- After deployment, generates complete TypeScript SDK
- Creates React hooks and UI components
- Packages as NPX-installable module
- Users run: `npx clarify-sdk install <package-id>`

## 🚀 **Deployment Options**

### **Local Development**
```bash
npm run dev  # http://localhost:3000
```

### **Production Deployment**
```bash
# Vercel (recommended)
vercel deploy

# Docker
docker build -t clarify-platform .
docker run -p 3000:3000 clarify-platform

# Node.js server
npm run build && npm start
```

## 🎨 **UI/UX Features**

### **Design System**
- **Glass morphism** with backdrop blur effects
- **Gradient themes** for each major section
- **Smooth animations** with Framer Motion
- **Progress indicators** for all async operations
- **Toast notifications** for user feedback

### **Responsive Design**
- **Mobile-first** approach
- **Tablet optimization** for development workflows
- **Desktop enhancement** with advanced layouts
- **Keyboard shortcuts** for power users

## 🔧 **Configuration**

### **Environment Variables**
```bash
# AI Provider (at least one required)
GEMINI_API_KEY=your_gemini_key          # Free from makersuite.google.com
OPENAI_API_KEY=your_openai_key          # Optional
ANTHROPIC_API_KEY=your_claude_key       # Optional

# Stacks Network
NEXT_PUBLIC_STACKS_NETWORK=testnet
NEXT_PUBLIC_STACKS_API_URL=https://api.testnet.hiro.so
```

### **Development Settings**
- **Hot reload** enabled with Turbopack
- **TypeScript strict mode** for code quality  
- **ESLint** with Next.js and TypeScript rules
- **Prettier** integration for code formatting

## 🎯 **Common Development Tasks**

### **Adding New AI Providers**
1. Extend `ai-service-unified.ts` with new provider
2. Add provider configuration to types
3. Update UI components for provider selection
4. Test provider fallback logic

### **Extending Contract Templates**
1. Add template to `ContractGenerator` component
2. Update mock generation in API route
3. Test template generation end-to-end
4. Add template documentation

### **Modifying UI Components**
1. Update components in `/src/components/`
2. Follow existing design patterns
3. Use consistent animations and spacing  
4. Test responsive behavior

## 🌟 **Key Features for Users**

### **AI-Powered Generation**
- Describe contracts in plain English
- Get production-ready Clarity code
- Multiple AI providers with smart fallbacks
- Works immediately with mock generation

### **Complete Development Pipeline**  
- Generate → Edit → Test → Deploy → Monitor
- Automated testing with comprehensive coverage
- One-click deployment to Stacks blockchain
- Real-time progress tracking

### **NPX Distribution**
- Generate complete SDKs for deployed contracts
- React hooks and UI components included
- One command install: `npx clarify-sdk install <id>`
- Full TypeScript support with IntelliSense

## ⚡ **Performance & Optimization**

### **Build Optimization**
- **Turbopack** for faster builds and hot reload
- **Code splitting** for optimal bundle sizes
- **Image optimization** with Next.js
- **Static generation** where possible

### **Runtime Performance**
- **Zustand** for efficient state management
- **Monaco Editor** with lazy loading
- **Framer Motion** with optimized animations  
- **API routes** with proper caching

---

## 🎉 **Ready to Use!**

The Clarify Platform is **100% complete** and ready for immediate use. All todos are finished, all features implemented, and the app is fully functional.

**Get started in 2 minutes:**
1. Get free Gemini API key
2. Run `./scripts/deploy.sh` 
3. Open http://localhost:3000
4. Start building smart contracts with AI!

🚀 **Happy coding with Clarify!**
