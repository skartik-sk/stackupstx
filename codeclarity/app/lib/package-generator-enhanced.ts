import archiver from 'archiver';
import fs from 'fs-extra';
import path from 'path';
import { GenerateCodeResponse } from './ai-service-enhanced';

export interface PackageGenerationOptions {
  projectName: string;
  version?: string;
  description?: string;
  author?: string;
  outputPath?: string;
}

export interface GeneratedPackage {
  packagePath: string;
  installCommand: string;
  readmeContent: string;
  projectStructure: string[];
}

export class PackageGenerator {
  private tempDir: string;

  constructor() {
    this.tempDir = path.join(process.cwd(), 'temp-packages');
  }

  async generateNPXPackage(
    codeResponse: GenerateCodeResponse,
    options: PackageGenerationOptions
  ): Promise<GeneratedPackage> {
    const projectName = this.sanitizePackageName(options.projectName);
    const projectPath = path.join(this.tempDir, projectName);

    try {
      // Create project directory structure
      await fs.ensureDir(projectPath);
      await this.createProjectStructure(projectPath, codeResponse, options);

      // Generate package archive
      const packagePath = await this.createPackageArchive(projectPath, projectName);

      // Generate install command and documentation
      const installCommand = `npx create-stackup-dapp@latest ${projectName}`;
      const readmeContent = this.generateReadme(codeResponse, options, installCommand);
      const projectStructure = await this.getProjectStructure(projectPath);

      return {
        packagePath,
        installCommand,
        readmeContent,
        projectStructure
      };
    } catch (error) {
      console.error('Package generation failed:', error);
      throw new Error(`Failed to generate package: ${error}`);
    }
  }

  private async createProjectStructure(
    projectPath: string,
    codeResponse: GenerateCodeResponse,
    options: PackageGenerationOptions
  ): Promise<void> {
    // Create package.json
    const packageJson = this.createPackageJson(options, codeResponse);
    await fs.writeFile(
      path.join(projectPath, 'package.json'),
      JSON.stringify(packageJson, null, 2)
    );

    // Create Clarinet.toml
    const clarinetConfig = this.createClarinetConfig(options.projectName);
    await fs.writeFile(path.join(projectPath, 'Clarinet.toml'), clarinetConfig);

    // Create contracts directory and contract file
    const contractsDir = path.join(projectPath, 'contracts');
    await fs.ensureDir(contractsDir);
    await fs.writeFile(
      path.join(contractsDir, `${options.projectName}.clar`),
      codeResponse.contract
    );

    // Create tests directory and test files
    const testsDir = path.join(projectPath, 'tests');
    await fs.ensureDir(testsDir);
    codeResponse.tests.forEach(async (test, index) => {
      if (test.trim()) {
        await fs.writeFile(
          path.join(testsDir, `${options.projectName}${index > 0 ? `_${index}` : ''}_test.ts`),
          test
        );
      }
    });

    // Create Next.js app structure
    await this.createNextJSStructure(projectPath, codeResponse, options);

    // Create deployment scripts
    await this.createDeploymentStructure(projectPath, codeResponse, options);

    // Create documentation
    await fs.writeFile(
      path.join(projectPath, 'README.md'),
      this.generateReadme(codeResponse, options)
    );

    // Create NPX executable script
    await this.createNPXScript(projectPath, options);
  }

  private async createNextJSStructure(
    projectPath: string,
    codeResponse: GenerateCodeResponse,
    options: PackageGenerationOptions
  ): Promise<void> {
    // Create app directory
    const appDir = path.join(projectPath, 'app');
    await fs.ensureDir(appDir);

    // Create layout.tsx
    const layoutContent = this.generateLayoutComponent(options);
    await fs.writeFile(path.join(appDir, 'layout.tsx'), layoutContent);

    // Create page.tsx (main app component)
    await fs.writeFile(path.join(appDir, 'page.tsx'), codeResponse.uiComponents);

    // Create components directory
    const componentsDir = path.join(appDir, 'components');
    await fs.ensureDir(componentsDir);

    // Create wallet provider component
    const walletProviderContent = this.generateWalletProvider();
    await fs.writeFile(
      path.join(componentsDir, 'WalletProvider.tsx'),
      walletProviderContent
    );

    // Create contract interaction hooks
    const hooksDir = path.join(appDir, 'hooks');
    await fs.ensureDir(hooksDir);
    const contractHooksContent = this.generateContractHooks(options.projectName);
    await fs.writeFile(
      path.join(hooksDir, 'useContract.ts'),
      contractHooksContent
    );

    // Create global styles
    const globalStyles = this.generateGlobalStyles();
    await fs.writeFile(path.join(appDir, 'globals.css'), globalStyles);

    // Create Next.js config
    const nextConfig = this.generateNextConfig();
    await fs.writeFile(path.join(projectPath, 'next.config.js'), nextConfig);

    // Create TypeScript config
    const tsConfig = this.generateTSConfig();
    await fs.writeFile(path.join(projectPath, 'tsconfig.json'), tsConfig);

    // Create Tailwind config
    const tailwindConfig = this.generateTailwindConfig();
    await fs.writeFile(path.join(projectPath, 'tailwind.config.js'), tailwindConfig);
  }

  private async createDeploymentStructure(
    projectPath: string,
    codeResponse: GenerateCodeResponse,
    options: PackageGenerationOptions
  ): Promise<void> {
    const scriptsDir = path.join(projectPath, 'scripts');
    await fs.ensureDir(scriptsDir);

    // Create deployment script
    await fs.writeFile(
      path.join(scriptsDir, 'deploy.ts'),
      codeResponse.deploymentScript
    );

    // Create environment template
    const envTemplate = this.generateEnvTemplate();
    await fs.writeFile(path.join(projectPath, '.env.example'), envTemplate);
  }

  private async createNPXScript(
    projectPath: string,
    options: PackageGenerationOptions
  ): Promise<void> {
    const binDir = path.join(projectPath, 'bin');
    await fs.ensureDir(binDir);

    const npxScript = this.generateNPXScript(options);
    await fs.writeFile(path.join(binDir, 'create-dapp.js'), npxScript);
    
    // Make script executable
    await fs.chmod(path.join(binDir, 'create-dapp.js'), '755');
  }

  private createPackageJson(
    options: PackageGenerationOptions,
    codeResponse: GenerateCodeResponse
  ): any {
    return {
      name: `stackup-${options.projectName}`,
      version: options.version || '1.0.0',
      description: options.description || `Generated Stacks dApp: ${options.projectName}`,
      main: 'app/page.tsx',
      bin: {
        [`create-${options.projectName}-dapp`]: './bin/create-dapp.js'
      },
      scripts: {
        dev: 'next dev',
        build: 'next build',
        start: 'next start',
        deploy: 'clarinet deploy --testnet',
        'deploy:mainnet': 'clarinet deploy --mainnet',
        test: 'clarinet test',
        'test:coverage': 'clarinet test --coverage',
        lint: 'next lint',
        'type-check': 'tsc --noEmit'
      },
      dependencies: {
        '@stacks/connect': '^8.2.0',
        '@stacks/connect-react': '^23.1.0',
        '@stacks/network': '^7.2.0',
        '@stacks/transactions': '^7.2.0',
        '@hirosystems/clarinet-sdk': '^3.5.0',
        next: '15.5.2',
        react: '^18.0.0',
        'react-dom': '^18.0.0',
        typescript: '^5.0.0',
        'lucide-react': '^0.542.0',
        sonner: '^2.0.7'
      },
      devDependencies: {
        '@types/react': '^18.0.0',
        '@types/react-dom': '^18.0.0',
        '@types/node': '^20.0.0',
        tailwindcss: '^4.0.0',
        autoprefixer: '^10.0.0',
        postcss: '^8.0.0',
        eslint: '^8.0.0',
        'eslint-config-next': '15.5.2'
      },
      keywords: [
        'stacks',
        'clarity',
        'blockchain',
        'smart-contract',
        'web3',
        'dapp',
        options.projectName
      ],
      author: options.author || 'StackUp Platform',
      license: 'MIT',
      repository: {
        type: 'git',
        url: `https://github.com/stackup-platform/${options.projectName}`
      },
      engines: {
        node: '>=18.0.0',
        npm: '>=8.0.0'
      }
    };
  }

  private createClarinetConfig(projectName: string): string {
    return `[project]
name = "${projectName}"
description = "Generated Stacks smart contract project"
authors = ["StackUp Platform"]
telemetry = false
cache_dir = ".clarinet"

[contracts.${projectName}]
path = "contracts/${projectName}.clar"
depends_on = []

[repl]
costs_version = 3
parser_version = 2

[repl.analysis]
passes = ["check_checker"]

[[repl.analysis.check_checker]]
strict = false
trusted_sender = false
trusted_caller = false
callee_filter = false

[contracts.${projectName}.mainnet]
path = "contracts/${projectName}.clar"

[contracts.${projectName}.testnet]
path = "contracts/${projectName}.clar"

[project.requirements]
clarinet_version = "2.0.0"`;
  }

  private generateLayoutComponent(options: PackageGenerationOptions): string {
    return `import './globals.css'
import { WalletProvider } from './components/WalletProvider'

export const metadata = {
  title: '${options.projectName} - Stacks dApp',
  description: '${options.description || `${options.projectName} powered by Stacks blockchain`}',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <WalletProvider>
          {children}
        </WalletProvider>
      </body>
    </html>
  )
}`;
  }

  private generateWalletProvider(): string {
    return `'use client'

import { Connect } from '@stacks/connect-react'
import { StacksTestnet, StacksMainnet } from '@stacks/network'

interface WalletProviderProps {
  children: React.ReactNode
}

export function WalletProvider({ children }: WalletProviderProps) {
  const appDetails = {
    name: 'StackUp Generated dApp',
    icon: '/logo.svg'
  }

  const network = process.env.NODE_ENV === 'production' 
    ? new StacksMainnet() 
    : new StacksTestnet()

  return (
    <Connect
      authOptions={{
        appDetails,
        onFinish: ({ userSession }) => {
          console.log('User session:', userSession.loadUserData())
        },
        userSession: undefined
      }}
      network={network}
    >
      {children}
    </Connect>
  )
}`;
  }

  private generateContractHooks(contractName: string): string {
    return `import { useState, useCallback } from 'react'
import { 
  useStacks,
  useSTXAddress 
} from '@stacks/connect-react'
import {
  callReadOnlyFunction,
  makeContractCall,
  broadcastTransaction,
  AnchorMode,
  PostConditionMode,
  stringUtf8CV,
  uintCV
} from '@stacks/transactions'
import { StacksTestnet, StacksMainnet } from '@stacks/network'

const network = process.env.NODE_ENV === 'production' 
  ? new StacksMainnet() 
  : new StacksTestnet()

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || ''
const CONTRACT_NAME = '${contractName}'

export function useContract() {
  const { doContractCall } = useStacks()
  const stxAddress = useSTXAddress()
  const [loading, setLoading] = useState(false)

  const callReadFunction = useCallback(async (
    functionName: string,
    functionArgs: any[] = []
  ) => {
    try {
      const result = await callReadOnlyFunction({
        contractAddress: CONTRACT_ADDRESS,
        contractName: CONTRACT_NAME,
        functionName,
        functionArgs,
        network,
        senderAddress: stxAddress || CONTRACT_ADDRESS
      })
      return result
    } catch (error) {
      console.error('Read function call failed:', error)
      throw error
    }
  }, [stxAddress])

  const callWriteFunction = useCallback(async (
    functionName: string,
    functionArgs: any[] = [],
    postConditions: any[] = []
  ) => {
    if (!stxAddress) {
      throw new Error('Wallet not connected')
    }

    setLoading(true)
    try {
      const txOptions = {
        contractAddress: CONTRACT_ADDRESS,
        contractName: CONTRACT_NAME,
        functionName,
        functionArgs,
        postConditions,
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Allow,
        network,
        onFinish: (data: any) => {
          console.log('Transaction successful:', data.txId)
          setLoading(false)
        },
        onCancel: () => {
          console.log('Transaction cancelled')
          setLoading(false)
        }
      }

      await doContractCall(txOptions)
    } catch (error) {
      console.error('Write function call failed:', error)
      setLoading(false)
      throw error
    }
  }, [doContractCall, stxAddress])

  return {
    callReadFunction,
    callWriteFunction,
    loading,
    isConnected: !!stxAddress,
    stxAddress
  }
}`;
  }

  private generateGlobalStyles(): string {
    return `@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --foreground-rgb: 0, 0, 0;
  --background-start-rgb: 214, 219, 220;
  --background-end-rgb: 255, 255, 255;
}

@media (prefers-color-scheme: dark) {
  :root {
    --foreground-rgb: 255, 255, 255;
    --background-start-rgb: 0, 0, 0;
    --background-end-rgb: 0, 0, 0;
  }
}

body {
  color: rgb(var(--foreground-rgb));
  background: linear-gradient(
      to bottom,
      transparent,
      rgb(var(--background-end-rgb))
    )
    rgb(var(--background-start-rgb));
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

.btn {
  @apply px-4 py-2 rounded-lg font-medium transition-colors;
}

.btn-primary {
  @apply bg-blue-600 hover:bg-blue-700 text-white;
}

.btn-secondary {
  @apply bg-gray-200 hover:bg-gray-300 text-gray-800;
}

.card {
  @apply bg-white rounded-xl shadow-lg p-6 border;
}

.input {
  @apply w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500;
}`;
  }

  private generateNextConfig(): string {
    return `/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      net: false,
      tls: false,
    }
    return config
  },
}

module.exports = nextConfig`;
  }

  private generateTSConfig(): string {
    return `{
  "compilerOptions": {
    "target": "es5",
    "lib": ["dom", "dom.iterable", "es6"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "baseUrl": ".",
    "paths": {
      "@/*": ["./app/*"],
      "@/components/*": ["./app/components/*"],
      "@/hooks/*": ["./app/hooks/*"],
      "@/lib/*": ["./app/lib/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}`;
  }

  private generateTailwindConfig(): string {
    return `/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'stacks-purple': '#5546FF',
        'stacks-orange': '#F7931A',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
}`;
  }

  private generateEnvTemplate(): string {
    return `# Environment Configuration
NODE_ENV=development

# Contract Configuration
NEXT_PUBLIC_CONTRACT_ADDRESS=your_contract_address_here
NEXT_PUBLIC_NETWORK=testnet

# API Keys (optional)
OPENAI_API_KEY=your_openai_key_here
GOOGLE_AI_API_KEY=your_gemini_key_here
ANTHROPIC_API_KEY=your_claude_key_here

# Stacks Configuration
NEXT_PUBLIC_STACKS_NETWORK=testnet
NEXT_PUBLIC_APP_NAME=Your App Name
NEXT_PUBLIC_APP_ICON=/logo.svg`;
  }

  private generateNPXScript(options: PackageGenerationOptions): string {
    return `#!/usr/bin/env node

const fs = require('fs-extra');
const path = require('path');
const { execSync } = require('child_process');

async function createDapp() {
  const projectName = process.argv[2] || '${options.projectName}';
  const targetDir = path.join(process.cwd(), projectName);

  console.log(\`🚀 Creating \${projectName} dApp...\`);

  try {
    // Copy template files
    const templateDir = path.join(__dirname, '..');
    await fs.copy(templateDir, targetDir, {
      filter: (src) => !src.includes('node_modules') && !src.includes('.git')
    });

    // Install dependencies
    console.log('📦 Installing dependencies...');
    process.chdir(targetDir);
    execSync('npm install', { stdio: 'inherit' });

    console.log(\`✅ \${projectName} dApp created successfully!\`);
    console.log(\`\`);
    console.log(\`Next steps:\`);
    console.log(\`  cd \${projectName}\`);
    console.log(\`  npm run dev\`);
    console.log(\`\`);
    console.log(\`To deploy your contract:\`);
    console.log(\`  npm run deploy\`);
    console.log(\`\`);
    console.log(\`Happy building! 🎉\`);

  } catch (error) {
    console.error('❌ Error creating dApp:', error.message);
    process.exit(1);
  }
}

createDapp();`;
  }

  private generateReadme(
    codeResponse: GenerateCodeResponse,
    options: PackageGenerationOptions,
    installCommand?: string
  ): string {
    return `# ${options.projectName}

${options.description || `A Stacks dApp generated by StackUp platform`}

## Quick Start

\`\`\`bash
${installCommand || `npx create-${options.projectName}-dapp@latest my-project`}
cd my-project
npm install
npm run dev
\`\`\`

## Features

- 🔗 Stacks blockchain integration
- 💼 Wallet connection (Leather, Xverse, Asigna)
- 🧪 Comprehensive test suite
- 🚀 One-click deployment
- 📱 Responsive UI
- 🔒 Security best practices

## Project Structure

\`\`\`
${options.projectName}/
├── app/                 # Next.js app directory
│   ├── components/      # React components
│   ├── hooks/          # Custom hooks
│   └── page.tsx        # Main app page
├── contracts/          # Clarity smart contracts
├── tests/              # Contract tests
├── scripts/            # Deployment scripts
└── README.md          # This file
\`\`\`

## Development

\`\`\`bash
# Start development server
npm run dev

# Run tests
npm run test

# Deploy to testnet
npm run deploy

# Deploy to mainnet
npm run deploy:mainnet
\`\`\`

## Smart Contract

${codeResponse.documentation}

## Usage

1. Connect your Stacks wallet
2. Interact with the contract functions through the UI
3. Monitor transactions on Stacks Explorer

## Environment Setup

Copy \`.env.example\` to \`.env\` and update the values:

\`\`\`bash
cp .env.example .env
\`\`\`

## Deployment

1. Set your contract address in \`.env\`
2. Run deployment script:

\`\`\`bash
npm run deploy
\`\`\`

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License - see LICENSE file for details.

---

Generated by [StackUp Platform](https://stackup.dev) 🚀`;
  }

  private async createPackageArchive(projectPath: string, projectName: string): Promise<string> {
    const archivePath = path.join(this.tempDir, `${projectName}.tar.gz`);
    
    return new Promise((resolve, reject) => {
      const output = fs.createWriteStream(archivePath);
      const archive = archiver('tar', { gzip: true });

      output.on('close', () => resolve(archivePath));
      archive.on('error', reject);

      archive.pipe(output);
      archive.directory(projectPath, false);
      archive.finalize();
    });
  }

  private async getProjectStructure(projectPath: string): Promise<string[]> {
    const structure: string[] = [];
    
    const walk = async (dir: string, prefix = '') => {
      const files = await fs.readdir(dir);
      for (const file of files) {
        const filePath = path.join(dir, file);
        const stat = await fs.stat(filePath);
        
        if (stat.isDirectory()) {
          structure.push(`${prefix}${file}/`);
          await walk(filePath, `${prefix}  `);
        } else {
          structure.push(`${prefix}${file}`);
        }
      }
    };

    await walk(projectPath);
    return structure;
  }

  private sanitizePackageName(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/--+/g, '-')
      .replace(/^-|-$/g, '');
  }

  async cleanup(): Promise<void> {
    try {
      await fs.remove(this.tempDir);
    } catch (error) {
      console.error('Cleanup failed:', error);
    }
  }
}
