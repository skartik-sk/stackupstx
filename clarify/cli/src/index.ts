#!/usr/bin/env node

import { Command } from 'commander';
import axios from 'axios';
import chalk from 'chalk';
import inquirer from 'inquirer';
import fs from 'fs-extra';
import path from 'path';
import ora from 'ora';
import extract from 'extract-zip';
import validatePackageName from 'validate-npm-package-name';

interface GeneratedPackage {
  id: string;
  contractName: string;
  contractId: string;
  packageName: string;
  version: string;
  downloadUrl: string;
  installCommand: string;
  npmCommand: string;
  createdAt: string;
  expiresAt: string;
}

class ClarifySDK {
  private baseUrl: string;
  private version: string = '1.0.0';

  constructor() {
    // Default to localhost for development, can be configured
    this.baseUrl = process.env.CLARIFY_API_URL || 'http://localhost:3000';
  }

  // Main CLI entry point
  async run() {
    const program = new Command();

    program
      .name('clarify-sdk')
      .description('CLI tool to install and manage Clarify-generated smart contract SDKs')
      .version(this.version);

    // Install command
    program
      .command('install <packageId>')
      .description('Install a generated SDK package')
      .option('-d, --directory <dir>', 'Installation directory', process.cwd())
      .option('-f, --force', 'Force overwrite existing files')
      .action(async (packageId: string, options) => {
        await this.installPackage(packageId, options);
      });

    // List command
    program
      .command('list')
      .description('List available SDK packages')
      .action(async () => {
        await this.listPackages();
      });

    // Generate command
    program
      .command('generate')
      .description('Generate a new SDK from a deployed contract')
      .action(async () => {
        await this.generateInteractive();
      });

    // Info command
    program
      .command('info <packageId>')
      .description('Get information about a specific package')
      .action(async (packageId: string) => {
        await this.getPackageInfo(packageId);
      });

    // Initialize command
    program
      .command('init')
      .description('Initialize a new project with Clarify SDK')
      .action(async () => {
        await this.initProject();
      });

    await program.parseAsync();
  }

  // Install a generated package
  async installPackage(packageId: string, options: any) {
    const spinner = ora('Fetching package information...').start();
    
    try {
      // Get package info
      const packageInfo = await this.fetchPackageInfo(packageId);
      if (!packageInfo) {
        spinner.fail('Package not found or expired');
        return;
      }

      spinner.text = 'Downloading package...';
      
      // Download the package
      const zipBuffer = await this.downloadPackage(packageId);
      if (!zipBuffer) {
        spinner.fail('Failed to download package');
        return;
      }

      const installDir = path.resolve(options.directory);
      const tempZipPath = path.join(installDir, `${packageId}.zip`);
      
      // Ensure install directory exists
      await fs.ensureDir(installDir);
      
      // Write zip file
      await fs.writeFile(tempZipPath, zipBuffer);
      
      spinner.text = 'Extracting files...';
      
      // Extract zip
      await extract(tempZipPath, { dir: installDir });
      
      // Remove temp zip file
      await fs.remove(tempZipPath);
      
      spinner.text = 'Installing dependencies...';
      
      // Check if package.json exists and install dependencies
      const packageJsonPath = path.join(installDir, 'package.json');
      if (await fs.pathExists(packageJsonPath)) {
        try {
          const { execSync } = require('child_process');
          execSync('npm install', { 
            cwd: installDir, 
            stdio: options.verbose ? 'inherit' : 'ignore'
          });
        } catch (error) {
          spinner.warn('Failed to install dependencies automatically. Run "npm install" manually.');
        }
      }
      
      spinner.succeed(`Package ${chalk.green(packageInfo.packageName)} installed successfully!`);
      
      console.log('\\n' + chalk.blue('📦 Package Details:'));
      console.log(`  Name: ${chalk.white(packageInfo.packageName)}`);
      console.log(`  Contract: ${chalk.white(packageInfo.contractName)}`);
      console.log(`  Contract ID: ${chalk.gray(packageInfo.contractId)}`);
      console.log(`  Directory: ${chalk.gray(installDir)}`);
      
      console.log('\\n' + chalk.blue('🚀 Next Steps:'));
      console.log(`  1. ${chalk.white('cd')} ${path.basename(installDir)}`);
      console.log(`  2. ${chalk.white('npm run build')} - Build the SDK`);
      console.log(`  3. ${chalk.white('npm test')} - Run tests`);
      console.log(`  4. Check ${chalk.white('README.md')} for usage examples`);
      
    } catch (error) {
      spinner.fail(`Installation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      console.error(chalk.red('Error details:'), error);
    }
  }

  // List available packages
  async listPackages() {
    const spinner = ora('Fetching available packages...').start();
    
    try {
      const response = await axios.get(`${this.baseUrl}/api/packages`);
      const packages: GeneratedPackage[] = response.data;
      
      spinner.stop();
      
      if (packages.length === 0) {
        console.log(chalk.yellow('No packages available'));
        return;
      }
      
      console.log(chalk.blue('\\n📦 Available SDK Packages:\\n'));
      
      packages.forEach(pkg => {
        const isExpired = new Date(pkg.expiresAt) < new Date();
        const status = isExpired ? chalk.red('EXPIRED') : chalk.green('AVAILABLE');
        
        console.log(`${chalk.white(pkg.packageName)} ${status}`);
        console.log(`  ${chalk.gray('ID:')} ${pkg.id}`);
        console.log(`  ${chalk.gray('Contract:')} ${pkg.contractName} (${pkg.contractId})`);
        console.log(`  ${chalk.gray('Created:')} ${new Date(pkg.createdAt).toLocaleString()}`);
        console.log(`  ${chalk.gray('Expires:')} ${new Date(pkg.expiresAt).toLocaleString()}`);
        console.log(`  ${chalk.gray('Install:')} ${chalk.cyan(pkg.installCommand)}`);
        console.log();
      });
      
    } catch (error) {
      spinner.fail('Failed to fetch packages');
      console.error(chalk.red('Error:'), error instanceof Error ? error.message : 'Unknown error');
    }
  }

  // Interactive package generation
  async generateInteractive() {
    console.log(chalk.blue('\\n🔧 Generate SDK from Deployed Contract\\n'));
    
    const answers = await inquirer.prompt([
      {
        type: 'input',
        name: 'contractId',
        message: 'Enter the contract ID (address.contract-name):',
        validate: (input: string) => {
          if (!input.includes('.')) {
            return 'Contract ID must be in format: address.contract-name';
          }
          return true;
        }
      },
      {
        type: 'list',
        name: 'network',
        message: 'Select network:',
        choices: [
          { name: 'Testnet', value: 'testnet' },
          { name: 'Mainnet', value: 'mainnet' }
        ],
        default: 'testnet'
      },
      {
        type: 'input',
        name: 'packageName',
        message: 'Enter package name:',
        validate: (input: string) => {
          const validation = validatePackageName(input);
          if (!validation.validForNewPackages) {
            return `Invalid package name: ${validation.errors?.join(', ') || 'Unknown error'}`;
          }
          return true;
        }
      },
      {
        type: 'checkbox',
        name: 'options',
        message: 'Select options to include:',
        choices: [
          { name: 'React hooks and components', value: 'react', checked: true },
          { name: 'Vue composables', value: 'vue' },
          { name: 'Testing utilities', value: 'testing', checked: true },
          { name: 'Documentation', value: 'docs', checked: true }
        ]
      },
      {
        type: 'list',
        name: 'uiFramework',
        message: 'Select UI framework:',
        choices: [
          { name: 'React', value: 'react' },
          { name: 'Vue', value: 'vue' },
          { name: 'Svelte', value: 'svelte' },
          { name: 'Vanilla JavaScript', value: 'vanilla' }
        ],
        default: 'react'
      },
      {
        type: 'list',
        name: 'styling',
        message: 'Select styling framework:',
        choices: [
          { name: 'Tailwind CSS', value: 'tailwind' },
          { name: 'Material-UI', value: 'mui' },
          { name: 'Chakra UI', value: 'chakra' },
          { name: 'Styled Components', value: 'styled-components' }
        ],
        default: 'tailwind'
      }
    ]);

    const spinner = ora('Generating SDK...').start();
    
    try {
      const response = await axios.post(`${this.baseUrl}/api/generate-sdk`, {
        contractId: answers.contractId,
        network: answers.network,
        packageName: answers.packageName,
        includeReactHooks: answers.options.includes('react'),
        includeVueComposables: answers.options.includes('vue'),
        includeTesting: answers.options.includes('testing'),
        includeDocumentation: answers.options.includes('docs'),
        uiFramework: answers.uiFramework,
        stylingFramework: answers.styling
      });
      
      const packageInfo: GeneratedPackage = response.data;
      
      spinner.succeed('SDK generated successfully!');
      
      console.log('\\n' + chalk.blue('📦 Generated Package:'));
      console.log(`  Package ID: ${chalk.white(packageInfo.id)}`);
      console.log(`  Package Name: ${chalk.white(packageInfo.packageName)}`);
      console.log(`  Contract: ${chalk.white(packageInfo.contractName)}`);
      
      console.log('\\n' + chalk.blue('🚀 Install the package:'));
      console.log(`  ${chalk.cyan(packageInfo.installCommand)}`);
      
      const { shouldInstall } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'shouldInstall',
          message: 'Install the package now?',
          default: true
        }
      ]);
      
      if (shouldInstall) {
        await this.installPackage(packageInfo.id, { directory: process.cwd() });
      }
      
    } catch (error) {
      spinner.fail('Generation failed');
      console.error(chalk.red('Error:'), error instanceof Error ? error.message : 'Unknown error');
    }
  }

  // Get package information
  async getPackageInfo(packageId: string) {
    const spinner = ora('Fetching package information...').start();
    
    try {
      const packageInfo = await this.fetchPackageInfo(packageId);
      
      if (!packageInfo) {
        spinner.fail('Package not found or expired');
        return;
      }
      
      spinner.stop();
      
      const isExpired = new Date(packageInfo.expiresAt) < new Date();
      const status = isExpired ? chalk.red('EXPIRED') : chalk.green('AVAILABLE');
      
      console.log(chalk.blue('\\n📦 Package Information:\\n'));
      console.log(`  ${chalk.gray('ID:')} ${packageInfo.id}`);
      console.log(`  ${chalk.gray('Name:')} ${packageInfo.packageName}`);
      console.log(`  ${chalk.gray('Version:')} ${packageInfo.version}`);
      console.log(`  ${chalk.gray('Status:')} ${status}`);
      console.log(`  ${chalk.gray('Contract:')} ${packageInfo.contractName}`);
      console.log(`  ${chalk.gray('Contract ID:')} ${packageInfo.contractId}`);
      console.log(`  ${chalk.gray('Created:')} ${new Date(packageInfo.createdAt).toLocaleString()}`);
      console.log(`  ${chalk.gray('Expires:')} ${new Date(packageInfo.expiresAt).toLocaleString()}`);
      
      console.log('\\n' + chalk.blue('📥 Installation:'));
      console.log(`  ${chalk.gray('Command:')} ${chalk.cyan(packageInfo.installCommand)}`);
      console.log(`  ${chalk.gray('NPM:')} ${chalk.cyan(packageInfo.npmCommand)}`);
      
    } catch (error) {
      spinner.fail('Failed to fetch package information');
      console.error(chalk.red('Error:'), error instanceof Error ? error.message : 'Unknown error');
    }
  }

  // Initialize a new project
  async initProject() {
    console.log(chalk.blue('\\n🎯 Initialize Clarify Project\\n'));
    
    const answers = await inquirer.prompt([
      {
        type: 'input',
        name: 'projectName',
        message: 'Project name:',
        default: 'my-clarify-app',
        validate: (input: string) => {
          if (!input.trim()) return 'Project name is required';
          return true;
        }
      },
      {
        type: 'list',
        name: 'template',
        message: 'Select project template:',
        choices: [
          { name: 'React + TypeScript', value: 'react-ts' },
          { name: 'Next.js + TypeScript', value: 'nextjs-ts' },
          { name: 'Vue + TypeScript', value: 'vue-ts' },
          { name: 'Vanilla TypeScript', value: 'vanilla-ts' }
        ],
        default: 'react-ts'
      },
      {
        type: 'confirm',
        name: 'installDependencies',
        message: 'Install dependencies?',
        default: true
      }
    ]);

    const projectDir = path.resolve(answers.projectName);
    const spinner = ora(`Creating project ${answers.projectName}...`).start();
    
    try {
      // Create project directory
      await fs.ensureDir(projectDir);
      
      // Generate template files
      await this.generateProjectTemplate(projectDir, answers.template);
      
      if (answers.installDependencies) {
        spinner.text = 'Installing dependencies...';
        const { execSync } = require('child_process');
        execSync('npm install', { cwd: projectDir, stdio: 'ignore' });
      }
      
      spinner.succeed(`Project ${chalk.green(answers.projectName)} created successfully!`);
      
      console.log('\\n' + chalk.blue('🚀 Next steps:'));
      console.log(`  1. ${chalk.white('cd')} ${answers.projectName}`);
      console.log(`  2. ${chalk.white('clarify-sdk generate')} - Generate SDK for your contract`);
      console.log(`  3. ${chalk.white('npm run dev')} - Start development server`);
      
    } catch (error) {
      spinner.fail('Project initialization failed');
      console.error(chalk.red('Error:'), error instanceof Error ? error.message : 'Unknown error');
    }
  }

  // Helper methods
  private async fetchPackageInfo(packageId: string): Promise<GeneratedPackage | null> {
    try {
      const response = await axios.get(`${this.baseUrl}/api/packages/${packageId}`);
      return response.data;
    } catch (error) {
      return null;
    }
  }

  private async downloadPackage(packageId: string): Promise<Buffer | null> {
    try {
      const response = await axios.get(`${this.baseUrl}/api/packages/${packageId}/download`, {
        responseType: 'arraybuffer'
      });
      return Buffer.from(response.data);
    } catch (error) {
      return null;
    }
  }

  private async generateProjectTemplate(projectDir: string, template: string) {
    // Basic project template files
    const packageJson = {
      name: path.basename(projectDir),
      version: '1.0.0',
      private: true,
      scripts: {
        dev: template.includes('next') ? 'next dev' : 'vite',
        build: template.includes('next') ? 'next build' : 'vite build',
        start: template.includes('next') ? 'next start' : 'vite preview',
        lint: 'eslint . --ext .ts,.tsx',
        test: 'jest'
      },
      dependencies: this.getTemplateDependencies(template),
      devDependencies: this.getTemplateDevDependencies(template)
    };

    await fs.writeJSON(path.join(projectDir, 'package.json'), packageJson, { spaces: 2 });

    // Create basic file structure
    await fs.ensureDir(path.join(projectDir, 'src'));
    
    // Create README
    const readme = `# ${path.basename(projectDir)}

A Clarify-powered Stacks application.

## Getting Started

1. Generate SDK for your contract:
   \`\`\`
   npx clarify-sdk generate
   \`\`\`

2. Install dependencies:
   \`\`\`
   npm install
   \`\`\`

3. Start development server:
   \`\`\`
   npm run dev
   \`\`\`

## Learn More

- [Clarify Documentation](https://clarify.dev)
- [Stacks Documentation](https://docs.stacks.co)
`;

    await fs.writeFile(path.join(projectDir, 'README.md'), readme);
  }

  private getTemplateDependencies(template: string): Record<string, string> {
    const base = {
      '@stacks/connect': '^8.2.0',
      '@stacks/connect-react': '^23.1.0',
      '@stacks/network': '^7.2.0',
      '@stacks/transactions': '^7.2.0'
    };

    switch (template) {
      case 'react-ts':
        return { ...base, react: '^18.2.0', 'react-dom': '^18.2.0' };
      case 'nextjs-ts':
        return { ...base, next: '^14.0.0', react: '^18.2.0', 'react-dom': '^18.2.0' };
      case 'vue-ts':
        return { ...base, vue: '^3.3.0' };
      default:
        return base;
    }
  }

  private getTemplateDevDependencies(template: string): Record<string, string> {
    const base = {
      typescript: '^5.0.0',
      '@types/node': '^20.0.0',
      eslint: '^8.0.0',
      '@typescript-eslint/parser': '^6.0.0',
      '@typescript-eslint/eslint-plugin': '^6.0.0',
      jest: '^29.0.0',
      '@types/jest': '^29.0.0'
    };

    switch (template) {
      case 'react-ts':
        return { 
          ...base, 
          '@types/react': '^18.0.0', 
          '@types/react-dom': '^18.0.0',
          vite: '^5.0.0',
          '@vitejs/plugin-react': '^4.0.0'
        };
      case 'nextjs-ts':
        return { ...base, '@types/react': '^18.0.0', '@types/react-dom': '^18.0.0' };
      case 'vue-ts':
        return { ...base, '@vitejs/plugin-vue': '^4.0.0', vite: '^5.0.0' };
      default:
        return base;
    }
  }
}

// Run the CLI
const cli = new ClarifySDK();
cli.run().catch((error) => {
  console.error(chalk.red('CLI Error:'), error);
  process.exit(1);
});
