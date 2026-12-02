import fs from 'fs-extra';
import path from 'path';
import archiver from 'archiver';
import { GenerateResponse } from './ai-service-stackup';

export interface NPXProjectConfig {
  projectName: string;
  description: string;
  author?: string;
  version?: string;
  license?: string;
  keywords?: string[];
}

export interface GeneratedProject {
  config: NPXProjectConfig;
  files: Record<string, string>;
  structure: ProjectStructure;
}

export interface ProjectStructure {
  src: Record<string, string>;
  components: Record<string, string>;
  tests: Record<string, string>;
  scripts: Record<string, string>;
  docs: Record<string, string>;
  config: Record<string, string>;
}

export class NPXGenerator {
  private tempDir: string;

  constructor(tempDir: string = '/tmp/stackup-projects') {
    this.tempDir = tempDir;
  }

  async generateNPXPackage(
    aiResponse: GenerateResponse, 
    config: NPXProjectConfig
  ): Promise<{ projectPath: string; packagePath: string; files: Record<string, string> }> {
    
    const projectSlug = this.sanitizeProjectName(config.projectName);
    const projectPath = path.join(this.tempDir, projectSlug);
    
    // Ensure temp directory exists
    await fs.ensureDir(projectPath);
    
    try {
      // Generate all project files
      const projectFiles = this.buildProjectFiles(aiResponse, config);
      
      // Write files to disk
      await this.writeProjectFiles(projectPath, projectFiles);
      
      // Create NPX package structure
      const packagePath = await this.createNPXPackage(projectPath, projectSlug, config);
      
      return {
        projectPath,
        packagePath,
        files: projectFiles
      };
      
    } catch (error) {
      // Clean up on error
      await fs.remove(projectPath);
      throw error;
    }
  }

  private buildProjectFiles(response: GenerateResponse, config: NPXProjectConfig): Record<string, string> {
    const projectSlug = this.sanitizeProjectName(config.projectName);
    const contractName = this.extractContractName(response.contract) || projectSlug;
    
    const files: Record<string, string> = {
      // Root configuration files
      'package.json': this.generatePackageJson(config),
      'README.md': this.generateReadme(config, response),
      '.gitignore': this.generateGitIgnore(),
      'Clarinet.toml': this.generateClarinetConfig(contractName),
      'next.config.js': this.generateNextConfig(),
      'tailwind.config.js': this.generateTailwindConfig(),
      'tsconfig.json': this.generateTSConfig(),
      'postcss.config.js': this.generatePostCSSConfig(),
      '.env.example': this.generateEnvExample(),
      
      // Source files
      [`contracts/${contractName}.clar`]: response.contract,
      'components/ContractInterface.tsx': response.uiComponents || this.generateDefaultUI(contractName),
      'components/WalletConnection.tsx': this.generateWalletComponent(),
      'lib/contract-utils.ts': this.generateContractUtils(contractName),
      'lib/types.ts': this.generateTypes(),
      'pages/index.tsx': this.generateIndexPage(config.projectName),
      'pages/_app.tsx': this.generateAppPage(),
      'styles/globals.css': this.generateGlobalStyles(),
      
      // Tests
      'tests/contract.test.ts': response.tests[0] || this.generateDefaultTest(contractName),
      'tests/integration.test.ts': response.tests[1] || this.generateIntegrationTest(contractName),
      
      // Scripts
      'scripts/deploy.ts': response.deploymentScript || this.generateDeployScript(contractName),
      'scripts/setup.ts': this.generateSetupScript(),
      
      // NPX specific files
      'bin/create-project.js': this.generateNPXBin(projectSlug),
      'templates/README.template.md': this.generateREADMETemplate(),
      'install.js': this.generateInstaller(),
      
      // Documentation
      'docs/deployment.md': this.generateDeploymentDocs(),
      'docs/usage.md': this.generateUsageDocs(response),
      'docs/api.md': this.generateAPIDocs(response)
    };

    return files;
  }

  private async writeProjectFiles(projectPath: string, files: Record<string, string>): Promise<void> {
    for (const [relativePath, content] of Object.entries(files)) {
      const fullPath = path.join(projectPath, relativePath);
      await fs.ensureDir(path.dirname(fullPath));
      await fs.writeFile(fullPath, content, 'utf-8');
    }
  }

  private async createNPXPackage(
    projectPath: string, 
    projectSlug: string, 
    config: NPXProjectConfig
  ): Promise<string> {
    
    const packagePath = path.join(this.tempDir, `${projectSlug}-package.tar.gz`);
    
    return new Promise((resolve, reject) => {
      const output = fs.createWriteStream(packagePath);
      const archive = archiver('tar', { gzip: true });
      
      output.on('close', () => resolve(packagePath));
      archive.on('error', reject);
      
      archive.pipe(output);
      archive.directory(projectPath, false);
      archive.finalize();
    });
  }

  // File generators
  private generatePackageJson(config: NPXProjectConfig): string {
    const projectSlug = this.sanitizeProjectName(config.projectName);
    
    return JSON.stringify({
      name: `create-stackup-${projectSlug}`,
      version: config.version || '1.0.0',
      description: config.description,
      main: 'index.js',
      bin: {
        [`create-stackup-${projectSlug}`]: './bin/create-project.js'
      },
      scripts: {
        dev: 'next dev',
        build: 'next build',
        start: 'next start',
        test: 'clarinet test',
        'test:watch': 'clarinet test --watch',
        deploy: 'ts-node scripts/deploy.ts',
        'deploy:testnet': 'npm run deploy -- --network testnet',
        'deploy:mainnet': 'npm run deploy -- --network mainnet',
        setup: 'ts-node scripts/setup.ts',
        lint: 'next lint',
        'type-check': 'tsc --noEmit'
      },
      keywords: [
        'stacks',
        'clarity',
        'blockchain',
        'smart-contract',
        'web3',
        'stackup',
        'dapp',
        ...(config.keywords || [])
      ],
      author: config.author || 'StackUp Platform',
      license: config.license || 'MIT',
      dependencies: {
        '@stacks/connect': '^8.2.0',
        '@stacks/connect-react': '^23.1.0',
        '@stacks/network': '^7.2.0',
        '@stacks/transactions': '^7.2.0',
        '@hirosystems/clarinet-sdk': '^3.5.0',
        'next': '15.5.2',
        'react': '19.1.0',
        'react-dom': '19.1.0',
        'typescript': '^5.0.0',
        'tailwindcss': '^4.0.0',
        'lucide-react': '^0.542.0',
        'clsx': '^2.0.0',
        'class-variance-authority': '^0.7.0'
      },
      devDependencies: {
        '@types/react': '^19',
        '@types/node': '^20',
        '@types/react-dom': '^19',
        'eslint': '^8',
        'eslint-config-next': '15.5.2',
        'autoprefixer': '^10',
        'postcss': '^8'
      },
      repository: {
        type: 'git',
        url: `https://github.com/stackup-platform/${projectSlug}.git`
      },
      bugs: {
        url: `https://github.com/stackup-platform/${projectSlug}/issues`
      },
      homepage: `https://github.com/stackup-platform/${projectSlug}#readme`
    }, null, 2);
  }

  private generateReadme(config: NPXProjectConfig, response: GenerateResponse): string {
    const projectSlug = this.sanitizeProjectName(config.projectName);
    
    return `# ${config.projectName}

${config.description}

This project was generated using **StackUp AI** - the complete smart contract development platform for Stacks blockchain.

## 🚀 Quick Start

\`\`\`bash
# Install the project
npx create-stackup-${projectSlug} my-${projectSlug}
cd my-${projectSlug}

# Install dependencies
npm install

# Set up environment
cp .env.example .env.local
# Edit .env.local with your configuration

# Start development server
npm run dev

# Run tests
npm test

# Deploy to testnet
npm run deploy:testnet
\`\`\`

## 📋 Features

- ✅ Complete Clarity smart contract
- ✅ Comprehensive test suite with Clarinet
- ✅ Modern React UI with Stacks wallet integration
- ✅ TypeScript support with strict typing
- ✅ Tailwind CSS for styling
- ✅ Automated deployment scripts
- ✅ Production-ready configuration

## 🏗️ Project Structure

\`\`\`
${projectSlug}/
├── contracts/          # Clarity smart contracts
├── components/         # React UI components
├── lib/               # Utility functions and types
├── pages/             # Next.js pages
├── scripts/           # Deployment and setup scripts
├── tests/             # Test files
├── styles/            # Global styles
└── docs/              # Documentation
\`\`\`

## 📖 Documentation

- [Deployment Guide](./docs/deployment.md)
- [Usage Instructions](./docs/usage.md)
- [API Reference](./docs/api.md)

## 🧪 Testing

\`\`\`bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Type checking
npm run type-check
\`\`\`

## 🚀 Deployment

### Testnet Deployment
\`\`\`bash
npm run deploy:testnet
\`\`\`

### Mainnet Deployment
\`\`\`bash
npm run deploy:mainnet
\`\`\`

## 🛠️ Development

\`\`\`bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start
\`\`\`

## 📄 License

${config.license || 'MIT'} © ${config.author || 'StackUp Platform'}

---

**Generated by StackUp AI** - The complete smart contract development platform for Stacks blockchain.

Visit [StackUp Platform](https://stackup.dev) for more AI-powered development tools.
`;
  }

  private generateNPXBin(projectSlug: string): string {
    return `#!/usr/bin/env node

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const projectName = process.argv[2];

if (!projectName) {
  console.log('\\n❌ Please specify a project name:');
  console.log(\`npx create-stackup-${projectSlug} my-project\\n\`);
  process.exit(1);
}

console.log(\`\\n🚀 Creating new StackUp project: \${projectName}\\n\`);

try {
  // Create project directory
  if (fs.existsSync(projectName)) {
    console.log(\`❌ Directory \${projectName} already exists!\`);
    process.exit(1);
  }

  // Run the installer
  require('./install.js')(projectName);
  
  console.log(\`\\n✅ Successfully created \${projectName}!\`);
  console.log('\\n📝 Next steps:');
  console.log(\`   cd \${projectName}\`);
  console.log('   npm install');
  console.log('   cp .env.example .env.local');
  console.log('   npm run dev');
  console.log('\\n🎉 Happy coding with StackUp!\\n');
  
} catch (error) {
  console.error('\\n❌ Error creating project:', error.message);
  process.exit(1);
}
`;
  }

  private generateInstaller(): string {
    return `const fs = require('fs');
const path = require('path');

module.exports = function install(projectName) {
  const projectPath = path.resolve(projectName);
  
  // Create project directory
  fs.mkdirSync(projectPath, { recursive: true });
  
  // Copy all files from the package to the new project
  const packageDir = __dirname;
  
  function copyRecursive(src, dest) {
    const stats = fs.statSync(src);
    
    if (stats.isDirectory()) {
      fs.mkdirSync(dest, { recursive: true });
      const entries = fs.readdirSync(src);
      
      for (const entry of entries) {
        // Skip npm/bin specific files
        if (['bin', 'install.js', 'node_modules'].includes(entry)) continue;
        
        copyRecursive(path.join(src, entry), path.join(dest, entry));
      }
    } else {
      fs.copyFileSync(src, dest);
    }
  }
  
  copyRecursive(packageDir, projectPath);
  
  // Update package.json with project name
  const packageJsonPath = path.join(projectPath, 'package.json');
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
  packageJson.name = projectName;
  fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));
  
  console.log(\`📦 Project files copied to \${projectPath}\`);
};
`;
  }

  // Additional file generators...
  private generateWalletComponent(): string {
    return `'use client';

import { useConnect } from '@stacks/connect-react';
import { useState, useEffect } from 'react';
import { Wallet, LogOut } from 'lucide-react';

export function WalletConnection() {
  const { authenticate, signOut, userSession } = useConnect();
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    if (userSession?.isUserSignedIn()) {
      setUserData(userSession.loadUserData());
    }
  }, [userSession]);

  const connectWallet = () => {
    authenticate({
      onFinish: (data) => {
        setUserData(data.userSession.loadUserData());
      },
      onCancel: () => console.log('User cancelled authentication'),
    });
  };

  const disconnectWallet = () => {
    signOut();
    setUserData(null);
  };

  if (userData) {
    return (
      <div className="flex items-center gap-3 px-4 py-2 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
        <div className="w-8 h-8 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center">
          <Wallet className="w-4 h-4 text-green-600 dark:text-green-400" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-green-800 dark:text-green-200">
            {userData.profile?.name || 'Connected'}
          </p>
          <p className="text-xs text-green-600 dark:text-green-400 truncate">
            {userData.identityAddress}
          </p>
        </div>
        <button
          onClick={disconnectWallet}
          className="p-1 text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-200"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={connectWallet}
      className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
    >
      <Wallet className="w-4 h-4" />
      Connect Wallet
    </button>
  );
}
`;
  }

  private generateDefaultUI(contractName: string): string {
    return `'use client';

import { useState } from 'react';
import { useConnect } from '@stacks/connect-react';
import { StacksTestnet } from '@stacks/network';
import { 
  makeContractCall, 
  broadcastTransaction,
  AnchorMode,
  PostConditionMode,
} from '@stacks/transactions';
import { WalletConnection } from './WalletConnection';

const network = new StacksTestnet();

export default function ContractInterface() {
  const { userSession } = useConnect();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string>('');

  const callContractFunction = async (functionName: string, args: any[] = []) => {
    if (!userSession?.isUserSignedIn()) {
      alert('Please connect your wallet first');
      return;
    }

    setLoading(true);
    try {
      const txOptions = {
        contractAddress: 'YOUR_CONTRACT_ADDRESS', // Update after deployment
        contractName: '${contractName}',
        functionName,
        functionArgs: args,
        senderKey: userSession.loadUserData().appPrivateKey,
        network,
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Allow,
      };

      const transaction = await makeContractCall(txOptions);
      const result = await broadcastTransaction(transaction, network);
      
      setResult(\`Transaction submitted: \${result.txid}\`);
    } catch (error) {
      console.error('Transaction failed:', error);
      setResult(\`Error: \${error.message}\`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          ${contractName.charAt(0).toUpperCase() + contractName.slice(1)} Interface
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Interact with your smart contract on the Stacks blockchain
        </p>
      </div>

      <div className="flex justify-center">
        <WalletConnection />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Contract Functions</h3>
          
          <div className="space-y-3">
            <button
              onClick={() => callContractFunction('example-function')}
              disabled={loading}
              className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-lg font-medium transition-colors"
            >
              {loading ? 'Processing...' : 'Call Function'}
            </button>
          </div>
        </div>

        <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Result</h3>
          <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded border min-h-[100px]">
            <pre className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap">
              {result || 'No transactions yet...'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
`;
  }

  // Utility methods
  private sanitizeProjectName(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/--+/g, '-')
      .replace(/^-|-$/g, '');
  }

  private extractContractName(contractCode: string): string | null {
    // Try to extract contract name from the code
    const match = contractCode.match(/\(define-(?:public|private|read-only)\s+\(([a-zA-Z-_][a-zA-Z0-9-_]*)/);
    return match ? match[1] : null;
  }

  // Additional generator methods would go here...
  private generateGitIgnore(): string {
    return `# Dependencies
node_modules/
.npm

# Production
.next/
out/
build/

# Runtime data
*.pid
*.seed
*.log

# Directory for instrumented libs
lib-cov

# Coverage directory used by tools like istanbul
coverage/

# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Editor directories and files
.vscode/
.idea/
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?

# OS generated files
.DS_Store
.DS_Store?
._*
.Spotlight-V100
.Trashes
ehthumbs.db
Thumbs.db

# Clarinet
.cache/
clarinet.log
`;
  }

  private generateClarinetConfig(contractName: string): string {
    return `[project]
name = "${contractName}"
description = "AI-generated Stacks smart contract"
authors = ["StackUp Platform"]
telemetry = false

[contracts.${contractName}]
path = "contracts/${contractName}.clar"

[repl]
costs = true
parser_version = 2
`;
  }

  private generateNextConfig(): string {
    return `/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    turbo: {
      rules: {
        '*.svg': {
          loaders: ['@svgr/webpack'],
          as: '*.js',
        },
      },
    },
  },
  webpack: (config) => {
    config.resolve.fallback = {
      fs: false,
      net: false,
      tls: false,
    };
    return config;
  },
};

module.exports = nextConfig;
`;
  }

  // More generator methods would continue here...
  private generateTailwindConfig(): string { return 'module.exports = { /* Tailwind config */ };'; }
  private generateTSConfig(): string { return '{ /* TypeScript config */ }'; }
  private generatePostCSSConfig(): string { return 'module.exports = { /* PostCSS config */ };'; }
  private generateEnvExample(): string { return '# Environment variables example'; }
  private generateContractUtils(contractName: string): string { return '// Contract utility functions'; }
  private generateTypes(): string { return '// TypeScript type definitions'; }
  private generateIndexPage(projectName: string): string { return '// Next.js index page'; }
  private generateAppPage(): string { return '// Next.js _app.tsx'; }
  private generateGlobalStyles(): string { return '/* Global CSS styles */'; }
  private generateDefaultTest(contractName: string): string { return '// Default test file'; }
  private generateIntegrationTest(contractName: string): string { return '// Integration test file'; }
  private generateDeployScript(contractName: string): string { return '// Deployment script'; }
  private generateSetupScript(): string { return '// Setup script'; }
  private generateREADMETemplate(): string { return '# README template'; }
  private generateDeploymentDocs(): string { return '# Deployment documentation'; }
  private generateUsageDocs(response: GenerateResponse): string { return '# Usage documentation'; }
  private generateAPIDocs(response: GenerateResponse): string { return '# API documentation'; }
}

// Export utility functions
export async function generateNPXPackage(
  aiResponse: GenerateResponse,
  config: NPXProjectConfig,
  outputDir?: string
): Promise<{ projectPath: string; packagePath: string; files: Record<string, string> }> {
  
  const generator = new NPXGenerator(outputDir);
  return generator.generateNPXPackage(aiResponse, config);
}
