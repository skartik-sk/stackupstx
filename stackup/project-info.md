# StackUp Project File Structure and Descriptions

Based on my analysis of the codebase, here's a comprehensive overview of what each file and directory contains. This can be used to update or create a detailed README section explaining the project structure.

## Project Overview
StackUp is a decentralized marketplace built on the Stacks blockchain for bounties, grants, projects, and ideas. It uses Next.js for the frontend, MongoDB for data storage, and Clarity smart contracts for on-chain escrow functionality.

## Directory Structure and File Descriptions

### Root Level Files
- **README.md**: Main project documentation with executive summary, problem/solution, features, tech stack, roadmap, and setup instructions
- **package.json**: Node.js dependencies and scripts (Next.js, React, Stacks libraries, UI components)
- **next.config.js**: Next.js configuration
- **tailwind.config.ts**: Tailwind CSS configuration with custom theme
- **tsconfig.json**: TypeScript configuration
- **eslint.config.mjs**: ESLint configuration
- **components.json**: shadcn/ui component configuration
- **idea.txt**: Original project pitch and detailed specification document
- **.gitignore**: Git ignore patterns
- **.npmrc**: npm configuration
- **bun.lock**: Bun package manager lock file
- **vercel.json**: Vercel deployment configuration
- **vercelignore**: Files to ignore during Vercel deployment

### contracts/
Contains Clarity smart contracts for the Stacks blockchain:
- **bounty-escrow.clar**: Full-featured escrow contract for bounty payments with creator, recipient, and completion tracking
- **simple-bounty.clar**: Minimal bounty contract for testing purposes

### public/
Static assets served by Next.js:
- **favicon.ico**: Website favicon
- **logo.png**: StackUp logo
- **manifest.json**: PWA manifest
- **next.svg, vercel.svg, window.svg, globe.svg, file.svg**: UI icons and graphics
- **Gemini_Generated_Image_*.png**: Generated images for the project

### src/app/
Next.js 14 app router pages and layouts:
- **layout.tsx**: Root layout with Stacks wallet provider and global styles
- **page.tsx**: Homepage with landing sections
- **globals.css**: Global CSS styles with Tailwind

#### src/app/admin-dashboard/
- **page.tsx**: Admin dashboard for platform oversight

#### src/app/apply/
Application forms:
- **bounty/page.tsx**: Apply for bounties
- **project/page.tsx**: Apply for projects

#### src/app/bounties/
Bounty-related pages:
- **[id]/page.tsx**: Individual bounty details
- **page.tsx**: Bounty listings

#### src/app/create/
Creation forms:
- **bounty/page.tsx**: Create new bounty
- **grant/page.tsx**: Create new grant
- **idea/page.tsx**: Submit new idea
- **project/page.tsx**: Create new project

#### src/app/creator-dashboard/
- **page.tsx**: Dashboard for content creators

#### src/app/dashboard/
- **page.tsx**: Main user dashboard

#### src/app/grants/
Grant-related pages:
- **[id]/page.tsx**: Individual grant details
- **page.tsx**: Grant listings

#### src/app/help/
- **page.tsx**: Help and support page

#### src/app/ideas/
Idea-related pages:
- **[id]/page.tsx**: Individual idea details
- **page.tsx**: Idea listings

#### src/app/profile/
- **page.tsx**: User profile page

#### src/app/projects/
Project-related pages:
- **[id]/page.tsx**: Individual project details
- **page.tsx**: Project listings

#### src/app/search/
- **page.tsx**: Global search page

#### src/app/stacker-dashboard/
- **page.tsx**: Dashboard for builders/participants

### src/components/
Reusable React components:

#### src/components/auth/
Authentication components:
- **auth-provider.tsx**: Authentication context provider
- **connect-wallet-dialog.tsx**: Wallet connection dialog
- **swp.tsx**: Stacks Wallet Provider component
- **uix.tsx**: UI components for auth
- **user-profile-dialog.tsx**: User profile dialog

#### src/components/grants/
Grant-related components:
- **grants-filters.tsx**: Filtering for grants
- **grants-header.tsx**: Header for grants page
- **grants-list.tsx**: List of grants

#### src/components/ideas/
Idea-related components:
- **ideas-filters.tsx**: Filtering for ideas
- **ideas-header.tsx**: Header for ideas page
- **ideas-list.tsx**: List of ideas

#### src/components/landing/
Landing page sections:
- **AdvantageSection.tsx**: Platform advantages
- **ExecutiveSummary.tsx**: Executive summary section
- **FeaturesSection.tsx**: Key features
- **Footer.tsx**: Site footer
- **ProblemSection.tsx**: Problem statement
- **RoadmapSection.tsx**: Development roadmap
- **SolutionSection.tsx**: Solution overview
- **TeamSection.tsx**: Team information
- **TechStackSection.tsx**: Technology stack

#### src/components/projects/
Project-related components:
- **projects-filters.tsx**: Filtering for projects
- **projects-header.tsx**: Header for projects page
- **projects-list.tsx**: List of projects

#### src/components/search/
- **global-search.tsx**: Global search component

#### src/components/ui/
shadcn/ui components (buttons, dialogs, forms, etc.):
- **accordion.tsx, avatar.tsx, badge.tsx, button.tsx, card.tsx, checkbox.tsx, dialog.tsx, dropdown-menu.tsx, input.tsx, label.tsx, progress.tsx, select.tsx, slider.tsx, switch.tsx, tabs.tsx, textarea.tsx, etc.**

#### src/components/wallet/
- **ConnectWalletButton.tsx**: Wallet connection button

#### src/components/
- **hero-section.tsx**: Hero section component
- **navigation.tsx**: Main navigation bar
- **WalletDiagnostic.tsx**: Wallet diagnostic tool

### src/contexts/
React contexts:
- **WalletContext.tsx**: Wallet state management
- **WalletContextNew.tsx**: Updated wallet context

### src/hooks/
Custom React hooks:
- **useBounties.ts**: Hook for bounty data
- **useContracts.ts**: Hook for contract interactions
- **useGrantContract.ts**: Hook for grant contracts
- **useGrants.ts**: Hook for grants data
- **useIdeas.ts**: Hook for ideas data
- **useProjectContract.ts**: Hook for project contracts
- **useProjects.ts**: Hook for projects data
- **useStacksContracts.ts**: Hook for Stacks contracts
- **useUsers.ts**: Hook for user data

### src/lib/
Core libraries and utilities:

#### src/lib/api/
API service modules:
- **bounties.ts**: Bounty API endpoints
- **config.ts**: API configuration
- **grants.ts**: Grants API endpoints
- **ideas.ts**: Ideas API endpoints
- **index.ts**: API exports
- **projects.ts**: Projects API endpoints
- **users.ts**: Users API endpoints

#### src/lib/
- **api.ts**: Main API service with request handling
- **contracts.ts**: Contract interaction services (BountyContractService, MilestoneContractService, etc.)
- **data.ts**: Static data and constants
- **mockData.ts**: Mock data for development
- **models.ts**: Data models and types
- **mongodb.ts**: MongoDB connection and utilities
- **simpleData.ts**: Simple data structures
- **stacks-contracts.ts**: Stacks contract utilities
- **stacksContracts.ts**: Additional contract utilities
- **utils.ts**: General utility functions

### src/providers/
- **StacksProvider.tsx**: Stacks blockchain provider

### src/services/
Contract service classes:
- **bountyContract.ts**: Bounty contract service
- **grantContract.ts**: Grant contract service
- **index.ts**: Service exports
- **projectContract.ts**: Project contract service
- **simpleBountyContract.ts**: Simple bounty contract service

### src/utils/
- **testContracts.ts**: Contract testing utilities

## Key Technologies Used
- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Blockchain**: Stacks, Clarity smart contracts
- **Backend**: Node.js, Express, MongoDB
- **Wallet**: Stacks.js, @stacks/connect
- **State Management**: React Context
- **Forms**: React Hook Form, Zod validation
- **Charts**: Recharts
- **Icons**: Lucide React
- **Fonts**: Geist Sans/Mono

## Development Setup
The project uses standard Next.js development workflow with npm scripts for dev, build, and lint. It connects to Stacks testnet/mainnet and requires MongoDB for data storage.

This structure provides a comprehensive overview of the StackUp platform's codebase, organized for maintainability and scalability.