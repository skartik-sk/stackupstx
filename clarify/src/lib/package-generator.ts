import { aiService } from './ai-service-unified';
import { ContractInfo } from './stacks-deployment-service';
import archiver from 'archiver';
import fs from 'fs-extra';
import path from 'path';

export interface GeneratedPackage {
  id: string;
  contractName: string;
  contractId: string;
  packageName: string;
  version: string;
  files: GeneratedFile[];
  downloadUrl: string;
  installCommand: string;
  npmCommand: string;
  createdAt: Date;
  expiresAt: Date;
}

export interface GeneratedFile {
  path: string;
  content: string;
  type: 'typescript' | 'react' | 'json' | 'markdown' | 'javascript';
}

export interface SDKGenerationOptions {
  contractInfo: ContractInfo;
  packageName: string;
  includeReactHooks?: boolean;
  includeVueComposables?: boolean;
  includeTesting?: boolean;
  includeDocumentation?: boolean;
  uiFramework?: 'react' | 'vue' | 'svelte' | 'vanilla';
  stylingFramework?: 'tailwind' | 'mui' | 'chakra' | 'styled-components';
}

class PackageGeneratorService {
  private generatedPackages: Map<string, GeneratedPackage> = new Map();
  private readonly PACKAGE_EXPIRY_HOURS = 24; // 24 hours

  constructor() {
    // Clean up expired packages periodically
    setInterval(() => this.cleanupExpiredPackages(), 60 * 60 * 1000); // Every hour
  }

  // Generate complete SDK package for a deployed contract
  async generateSDK(options: SDKGenerationOptions): Promise<GeneratedPackage> {
    const packageId = this.generatePackageId();
    const { contractInfo, packageName } = options;

    try {
      const files: GeneratedFile[] = [];

      // Generate package.json
      files.push(await this.generatePackageJson(contractInfo, packageName, options));

      // Generate TypeScript types
      files.push(await this.generateTypeDefinitions(contractInfo));

      // Generate core SDK
      files.push(await this.generateCoreSDK(contractInfo));

      // Generate React hooks if requested
      if (options.includeReactHooks !== false) {
        files.push(await this.generateReactHooks(contractInfo, options));
        files.push(await this.generateReactComponents(contractInfo, options));
      }

      // Generate Vue composables if requested
      if (options.includeVueComposables) {
        files.push(await this.generateVueComposables(contractInfo));
      }

      // Generate testing utilities if requested
      if (options.includeTesting !== false) {
        files.push(await this.generateTestingUtilities(contractInfo));
        files.push(await this.generateExampleTests(contractInfo));
      }

      // Generate documentation
      if (options.includeDocumentation !== false) {
        files.push(await this.generateREADME(contractInfo, packageName, options));
        files.push(await this.generateAPIDocumentation(contractInfo));
        files.push(await this.generateExamples(contractInfo, options));
      }

      // Generate configuration files
      files.push(this.generateTSConfig());
      files.push(this.generateESLintConfig());
      files.push(this.generateGitignore());

      // Create the package
      const generatedPackage: GeneratedPackage = {
        id: packageId,
        contractName: contractInfo.contractName,
        contractId: contractInfo.contractId,
        packageName,
        version: '1.0.0',
        files,
        downloadUrl: `/api/packages/${packageId}/download`,
        installCommand: `npx clarify-sdk install ${packageId}`,
        npmCommand: `npm install @clarify-generated/${packageName}`,
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + this.PACKAGE_EXPIRY_HOURS * 60 * 60 * 1000),
      };

      // Store the package
      this.generatedPackages.set(packageId, generatedPackage);

      // Create ZIP file for download
      await this.createPackageZip(generatedPackage);

      return generatedPackage;

    } catch (error) {
      console.error('Error generating SDK:', error);
      throw new Error(`Failed to generate SDK: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Generate package.json
  private async generatePackageJson(
    contractInfo: ContractInfo, 
    packageName: string, 
    options: SDKGenerationOptions
  ): Promise<GeneratedFile> {
    const packageJson = {
      name: `@clarify-generated/${packageName}`,
      version: '1.0.0',
      description: `Generated SDK for ${contractInfo.contractName} smart contract on Stacks`,
      main: 'dist/index.js',
      types: 'dist/index.d.ts',
      files: ['dist/**/*'],
      scripts: {
        build: 'tsc',
        'build:watch': 'tsc --watch',
        test: 'jest',
        'test:watch': 'jest --watch',
        lint: 'eslint src/**/*.ts',
        'lint:fix': 'eslint src/**/*.ts --fix'
      },
      keywords: [
        'stacks',
        'clarity',
        'smart-contract',
        'blockchain',
        'web3',
        contractInfo.contractName,
        'sdk',
        'typescript'
      ],
      author: 'Clarify Platform',
      license: 'MIT',
      dependencies: {
        '@stacks/connect': '^8.2.0',
        '@stacks/connect-react': options.includeReactHooks ? '^23.1.0' : undefined,
        '@stacks/network': '^7.2.0',
        '@stacks/transactions': '^7.2.0',
        'react': options.includeReactHooks ? '^18.0.0' : undefined,
        'react-dom': options.includeReactHooks ? '^18.0.0' : undefined,
      },
      devDependencies: {
        '@types/node': '^20.0.0',
        '@types/react': options.includeReactHooks ? '^18.0.0' : undefined,
        '@types/react-dom': options.includeReactHooks ? '^18.0.0' : undefined,
        'typescript': '^5.0.0',
        'jest': options.includeTesting ? '^29.0.0' : undefined,
        '@types/jest': options.includeTesting ? '^29.0.0' : undefined,
        'eslint': '^8.0.0',
        '@typescript-eslint/parser': '^6.0.0',
        '@typescript-eslint/eslint-plugin': '^6.0.0'
      },
      peerDependencies: {
        'react': options.includeReactHooks ? '^16.8.0 || ^17.0.0 || ^18.0.0' : undefined,
        'react-dom': options.includeReactHooks ? '^16.8.0 || ^17.0.0 || ^18.0.0' : undefined,
      }
    };

    // Remove undefined values
    const cleanPackageJson = JSON.parse(JSON.stringify(packageJson, (key, value) => 
      value === undefined ? undefined : value
    ));

    return {
      path: 'package.json',
      content: JSON.stringify(cleanPackageJson, null, 2),
      type: 'json'
    };
  }

  // Generate TypeScript type definitions
  private async generateTypeDefinitions(contractInfo: ContractInfo): Promise<GeneratedFile> {
    const prompt = `Generate comprehensive TypeScript type definitions for this Clarity smart contract:

Contract: ${contractInfo.contractName}
Functions: ${JSON.stringify(contractInfo.functions, null, 2)}
Variables: ${JSON.stringify(contractInfo.variables, null, 2)}
Maps: ${JSON.stringify(contractInfo.maps, null, 2)}

Generate:
1. Interface for each function's parameters and return types
2. Types for all contract data structures
3. Union types for contract responses
4. Enum types for error codes
5. Event types if applicable
6. Complete type safety for all contract interactions

Return only the TypeScript code.`;

    const response = await aiService.generateContent(prompt);

    return {
      path: 'src/types/contract.ts',
      content: response.content,
      type: 'typescript'
    };
  }

  // Generate core SDK
  private async generateCoreSDK(contractInfo: ContractInfo): Promise<GeneratedFile> {
    const prompt = `Generate a comprehensive TypeScript SDK class for this Clarity smart contract:

Contract: ${contractInfo.contractName}
Contract ID: ${contractInfo.contractId}
Functions: ${JSON.stringify(contractInfo.functions, null, 2)}

The SDK should include:
1. A main class with methods for each public function
2. Proper error handling and type safety
3. Network configuration support (testnet/mainnet)
4. Transaction building and broadcasting
5. Read-only function calls
6. Event monitoring capabilities
7. Wallet integration support
8. Fee estimation
9. Transaction status monitoring
10. Comprehensive JSDoc documentation

Use modern TypeScript patterns and include proper imports from @stacks packages.`;

    const response = await aiService.generateContent(prompt);

    return {
      path: 'src/sdk/contract.ts',
      content: response.content,
      type: 'typescript'
    };
  }

  // Generate React hooks
  private async generateReactHooks(contractInfo: ContractInfo, options: SDKGenerationOptions): Promise<GeneratedFile> {
    const prompt = `Generate React hooks for this Clarity smart contract:

Contract: ${contractInfo.contractName}
Functions: ${JSON.stringify(contractInfo.functions, null, 2)}

Generate hooks for:
1. useContract${contractInfo.contractName} - Main contract hook
2. Individual hooks for each public function (use${functionName})
3. useContractRead hooks for read-only functions
4. useContractWrite hooks for state-changing functions
5. useTransactionStatus hook for monitoring transactions
6. useContractEvents hook for listening to events
7. Proper loading states, error handling, and TypeScript types
8. Integration with Stacks Connect for wallet functionality

Use modern React patterns with proper TypeScript typing.`;

    const response = await aiService.generateContent(prompt);

    return {
      path: 'src/hooks/index.ts',
      content: response.content,
      type: 'typescript'
    };
  }

  // Generate React components
  private async generateReactComponents(contractInfo: ContractInfo, options: SDKGenerationOptions): Promise<GeneratedFile> {
    const prompt = `Generate React components for this Clarity smart contract:

Contract: ${contractInfo.contractName}
Functions: ${JSON.stringify(contractInfo.functions, null, 2)}
UI Framework: ${options.uiFramework || 'react'}
Styling: ${options.stylingFramework || 'tailwind'}

Generate components for:
1. ContractInterface - Main interface component
2. Individual function call components
3. Transaction status display
4. Wallet connection component
5. Contract data display components
6. Form components for function inputs
7. Loading states and error boundaries

Use ${options.stylingFramework || 'Tailwind CSS'} for styling and include proper accessibility features.`;

    const response = await aiService.generateContent(prompt);

    return {
      path: 'src/components/index.tsx',
      content: response.content,
      type: 'react'
    };
  }

  // Generate Vue composables
  private async generateVueComposables(contractInfo: ContractInfo): Promise<GeneratedFile> {
    const prompt = `Generate Vue 3 composables for this Clarity smart contract:

Contract: ${contractInfo.contractName}
Functions: ${JSON.stringify(contractInfo.functions, null, 2)}

Generate composables using Composition API with proper TypeScript typing and reactivity.`;

    const response = await aiService.generateContent(prompt);

    return {
      path: 'src/composables/index.ts',
      content: response.content,
      type: 'typescript'
    };
  }

  // Generate testing utilities
  private async generateTestingUtilities(contractInfo: ContractInfo): Promise<GeneratedFile> {
    const content = `import { ContractCallOptions, contractPrincipalCV, standardPrincipalCV } from '@stacks/transactions';
import { StacksTestnet, StacksMainnet } from '@stacks/network';

export class ${contractInfo.contractName}TestUtils {
  private network: StacksTestnet | StacksMainnet;
  
  constructor(network: 'testnet' | 'mainnet' = 'testnet') {
    this.network = network === 'mainnet' ? new StacksMainnet() : new StacksTestnet();
  }

  // Mock data generators
  generateMockAddress(): string {
    return 'SP2J6ZY48GV1EZ5V2V5RB9MP66SW86PYKKNRV9EJ7';
  }

  generateMockTxId(): string {
    return '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
  }

  // Test setup utilities
  async setupTestEnvironment() {
    // Setup test environment
  }

  async cleanupTestEnvironment() {
    // Cleanup after tests
  }
}

export const testUtils = new ${contractInfo.contractName}TestUtils();`;

    return {
      path: 'src/testing/utils.ts',
      content,
      type: 'typescript'
    };
  }

  // Generate example tests
  private async generateExampleTests(contractInfo: ContractInfo): Promise<GeneratedFile> {
    const prompt = `Generate Jest test examples for this Clarity smart contract:

Contract: ${contractInfo.contractName}
Functions: ${JSON.stringify(contractInfo.functions, null, 2)}

Generate comprehensive test examples including:
1. Unit tests for each function
2. Integration tests
3. Error case tests
4. Mock setup and teardown
5. Proper TypeScript typing

Use Jest and include proper test utilities.`;

    const response = await aiService.generateContent(prompt);

    return {
      path: 'src/__tests__/contract.test.ts',
      content: response.content,
      type: 'typescript'
    };
  }

  // Generate README
  private async generateREADME(
    contractInfo: ContractInfo, 
    packageName: string, 
    options: SDKGenerationOptions
  ): Promise<GeneratedFile> {
    const content = `# ${packageName}

Generated SDK for the **${contractInfo.contractName}** smart contract on Stacks blockchain.

## Installation

\`\`\`bash
npm install @clarify-generated/${packageName}
\`\`\`

Or use the generated installer:

\`\`\`bash
npx clarify-sdk install ${packageName}
\`\`\`

## Quick Start

\`\`\`typescript
import { ${contractInfo.contractName}SDK } from '@clarify-generated/${packageName}';

// Initialize the SDK
const sdk = new ${contractInfo.contractName}SDK({
  network: 'testnet', // or 'mainnet'
  contractId: '${contractInfo.contractId}'
});

// Call contract functions
const result = await sdk.someFunction(parameters);
\`\`\`

## React Integration

${options.includeReactHooks ? `
\`\`\`tsx
import { use${contractInfo.contractName} } from '@clarify-generated/${packageName}';

function MyComponent() {
  const { contract, isLoading, error } = use${contractInfo.contractName}();
  
  // Use the contract
}
\`\`\`
` : ''}

## API Reference

### Functions

${contractInfo.functions.map(func => `
#### ${func.name}

- **Type**: ${func.access}
- **Parameters**: ${func.args.map(arg => `${arg.name}: ${arg.type}`).join(', ')}
- **Returns**: ${func.outputs.type}
`).join('')}

## Testing

\`\`\`bash
npm test
\`\`\`

## License

MIT

---

Generated by [Clarify Platform](https://clarify.dev) on ${new Date().toISOString()}
`;

    return {
      path: 'README.md',
      content,
      type: 'markdown'
    };
  }

  // Generate API documentation
  private async generateAPIDocumentation(contractInfo: ContractInfo): Promise<GeneratedFile> {
    const prompt = `Generate comprehensive API documentation for this smart contract SDK:

Contract: ${contractInfo.contractName}
Functions: ${JSON.stringify(contractInfo.functions, null, 2)}

Generate detailed API docs in Markdown format with:
1. Function descriptions
2. Parameter specifications
3. Return type documentation
4. Example usage
5. Error handling
6. Best practices`;

    const response = await aiService.generateContent(prompt);

    return {
      path: 'docs/api.md',
      content: response.content,
      type: 'markdown'
    };
  }

  // Generate usage examples
  private async generateExamples(contractInfo: ContractInfo, options: SDKGenerationOptions): Promise<GeneratedFile> {
    const prompt = `Generate practical usage examples for this smart contract SDK:

Contract: ${contractInfo.contractName}
Functions: ${JSON.stringify(contractInfo.functions, null, 2)}
Framework: ${options.uiFramework || 'react'}

Generate examples showing:
1. Basic usage patterns
2. Advanced use cases
3. Error handling
4. Integration with popular frameworks
5. Real-world scenarios`;

    const response = await aiService.generateContent(prompt);

    return {
      path: 'examples/usage.md',
      content: response.content,
      type: 'markdown'
    };
  }

  // Generate configuration files
  private generateTSConfig(): GeneratedFile {
    const tsConfig = {
      compilerOptions: {
        target: 'ES2020',
        module: 'commonjs',
        lib: ['ES2020', 'DOM'],
        outDir: './dist',
        rootDir: './src',
        strict: true,
        esModuleInterop: true,
        skipLibCheck: true,
        forceConsistentCasingInFileNames: true,
        declaration: true,
        declarationMap: true,
        sourceMap: true,
        removeComments: false,
        moduleResolution: 'node',
        resolveJsonModule: true,
        allowSyntheticDefaultImports: true,
        jsx: 'react-jsx'
      },
      include: ['src/**/*'],
      exclude: ['node_modules', 'dist', '**/*.test.ts', '**/*.spec.ts']
    };

    return {
      path: 'tsconfig.json',
      content: JSON.stringify(tsConfig, null, 2),
      type: 'json'
    };
  }

  private generateESLintConfig(): GeneratedFile {
    const eslintConfig = {
      parser: '@typescript-eslint/parser',
      extends: [
        'eslint:recommended',
        '@typescript-eslint/recommended'
      ],
      plugins: ['@typescript-eslint'],
      env: {
        node: true,
        es2020: true
      },
      rules: {
        '@typescript-eslint/no-unused-vars': 'error',
        '@typescript-eslint/explicit-function-return-type': 'warn',
        'prefer-const': 'error',
        'no-var': 'error'
      }
    };

    return {
      path: '.eslintrc.json',
      content: JSON.stringify(eslintConfig, null, 2),
      type: 'json'
    };
  }

  private generateGitignore(): GeneratedFile {
    const content = `node_modules/
dist/
.env
.env.local
.env.development.local
.env.test.local
.env.production.local
npm-debug.log*
yarn-debug.log*
yarn-error.log*
*.tsbuildinfo
.nyc_output
coverage/
.DS_Store
Thumbs.db`;

    return {
      path: '.gitignore',
      content,
      type: 'markdown'
    };
  }

  // Create ZIP file for package download
  private async createPackageZip(pkg: GeneratedPackage): Promise<void> {
    const outputDir = path.join(process.cwd(), 'generated-packages');
    const zipPath = path.join(outputDir, `${pkg.id}.zip`);

    // Ensure output directory exists
    await fs.ensureDir(outputDir);

    return new Promise((resolve, reject) => {
      const output = fs.createWriteStream(zipPath);
      const archive = archiver('zip', { zlib: { level: 9 } });

      output.on('close', () => resolve());
      archive.on('error', (err) => reject(err));

      archive.pipe(output);

      // Add all files to the archive
      pkg.files.forEach(file => {
        archive.append(file.content, { name: file.path });
      });

      archive.finalize();
    });
  }

  // Get generated package by ID
  getPackage(packageId: string): GeneratedPackage | null {
    return this.generatedPackages.get(packageId) || null;
  }

  // List all generated packages
  listPackages(): GeneratedPackage[] {
    return Array.from(this.generatedPackages.values());
  }

  // Download package as ZIP
  async downloadPackage(packageId: string): Promise<Buffer | null> {
    const zipPath = path.join(process.cwd(), 'generated-packages', `${packageId}.zip`);
    
    try {
      const exists = await fs.pathExists(zipPath);
      if (!exists) return null;
      
      return await fs.readFile(zipPath);
    } catch (error) {
      console.error('Error reading package file:', error);
      return null;
    }
  }

  // Generate unique package ID
  private generatePackageId(): string {
    return `pkg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Clean up expired packages
  private cleanupExpiredPackages(): void {
    const now = new Date();
    const expiredPackages: string[] = [];

    this.generatedPackages.forEach((pkg, id) => {
      if (pkg.expiresAt < now) {
        expiredPackages.push(id);
      }
    });

    expiredPackages.forEach(id => {
      this.generatedPackages.delete(id);
      // Also delete the zip file
      const zipPath = path.join(process.cwd(), 'generated-packages', `${id}.zip`);
      fs.remove(zipPath).catch(console.error);
    });

    if (expiredPackages.length > 0) {
      console.log(`Cleaned up ${expiredPackages.length} expired packages`);
    }
  }
}

// Export singleton instance
export const packageGenerator = new PackageGeneratorService();

export default packageGenerator;
