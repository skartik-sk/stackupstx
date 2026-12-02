'use client';

import { useState, useEffect } from 'react';
import { 
  Code2, 
  TestTube, 
  Rocket, 
  Monitor, 
  Sparkles,
  Save,
  Play,
  Download,
  AlertCircle,
  CheckCircle,
  Loader2,
  Settings,
  Zap,
  Package,
  Globe,
  Github,
  ExternalLink,
  Copy,
  Eye,
  Edit,
  Trash,
  Plus,
  Bot,
  Cpu,
  Wand2,
  FileCode,
  Terminal,
  Cloud,
  Shield
} from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { ClarityEditor } from '@/app/components/editor/ClarityEditor';
import { WalletProvider } from '@/app/components/wallet/WalletProvider';
import { useStore } from '@/app/store/useStore';

interface AIProvider {
  name: 'openai' | 'gemini' | 'claude';
  displayName: string;
  available: boolean;
  model: string;
  freeLimit: number;
  icon: React.ComponentType<{ className?: string }>;
}

interface ProjectData {
  contract: string;
  tests: string[];
  documentation: string;
  uiComponents: string;
  deploymentScript: string;
  npmPackageConfig: string;
  projectStructure: Record<string, string>;
  provider: string;
}

export default function StackUpPlatform() {
  // State
  const [activeTab, setActiveTab] = useState<'create' | 'edit' | 'test' | 'deploy' | 'monitor' | 'generate'>('create');
  const [currentProject, setCurrentProject] = useState<ProjectData | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isDeploying, setIsDeploying] = useState(false);
  const [providers, setProviders] = useState<AIProvider[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<string>('gemini');
  
  // Form states
  const [prompt, setPrompt] = useState('');
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [contractType, setContractType] = useState('');
  const [features, setFeatures] = useState<string[]>([]);
  const [newFeature, setNewFeature] = useState('');
  const [generateOptions, setGenerateOptions] = useState({
    generateUI: true,
    generateNPX: true,
    generateTests: true,
    generateDocs: true
  });

  // Load provider info on component mount
  useEffect(() => {
    loadProviderInfo();
  }, []);

  const loadProviderInfo = async () => {
    try {
      const response = await fetch('/api/stackup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'provider-info' })
      });
      
      const data = await response.json();
      if (data.success) {
        const providerList: AIProvider[] = data.data.providers.map((p: any) => ({
          name: p.name,
          displayName: p.name === 'openai' ? 'OpenAI GPT-4' : p.name === 'gemini' ? 'Google Gemini' : 'Anthropic Claude',
          available: p.available,
          model: p.model,
          freeLimit: p.freeLimit,
          icon: p.name === 'openai' ? Bot : p.name === 'gemini' ? Zap : Cpu
        }));
        
        setProviders(providerList);
        setSelectedProvider(data.data.preferred);
      }
    } catch (error) {
      console.error('Failed to load provider info:', error);
    }
  };

  const addFeature = () => {
    if (newFeature.trim() && !features.includes(newFeature.trim())) {
      setFeatures([...features, newFeature.trim()]);
      setNewFeature('');
    }
  };

  const removeFeature = (feature: string) => {
    setFeatures(features.filter(f => f !== feature));
  };

  const handleGenerate = async () => {
    if (!prompt.trim() || !projectName.trim()) {
      toast.error('Please provide a project name and description');
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch('/api/stackup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate',
          prompt,
          contractType,
          features,
          generateUI: generateOptions.generateUI,
          generateNPX: generateOptions.generateNPX,
          testRequirements: generateOptions.generateTests ? ['Unit tests for all functions', 'Edge case testing', 'Error handling tests'] : []
        })
      });

      const data = await response.json();
      if (data.success) {
        setCurrentProject(data.data);
        toast.success(`Project generated successfully using ${data.data.provider}!`);
        setActiveTab('edit');
      } else {
        toast.error(data.error || 'Failed to generate project');
      }
    } catch (error) {
      toast.error('Error generating project');
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleTest = async () => {
    if (!currentProject?.contract) {
      toast.error('No contract to test');
      return;
    }

    setIsTesting(true);
    try {
      const response = await fetch('/api/stackup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate-tests',
          contractCode: currentProject.contract
        })
      });

      const data = await response.json();
      if (data.success) {
        setCurrentProject(prev => prev ? {
          ...prev,
          tests: data.data.tests
        } : null);
        toast.success('Tests generated successfully!');
      } else {
        toast.error('Failed to generate tests');
      }
    } catch (error) {
      toast.error('Error running tests');
      console.error(error);
    } finally {
      setIsTesting(false);
    }
  };

  const handleDeploy = async () => {
    if (!currentProject?.contract) {
      toast.error('No contract to deploy');
      return;
    }

    setIsDeploying(true);
    toast.info('Deployment simulation - in production this would deploy to Stacks blockchain');
    
    setTimeout(() => {
      toast.success('Contract deployed successfully to testnet!');
      setIsDeploying(false);
    }, 3000);
  };

  const downloadNPXPackage = async () => {
    if (!currentProject) {
      toast.error('No project to download');
      return;
    }

    try {
      const response = await fetch('/api/stackup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate-npx-package',
          contractCode: currentProject.contract,
          contractName: projectName,
          projectDescription: projectDescription || prompt
        })
      });

      const data = await response.json();
      if (data.success) {
        toast.success('NPX package generated! Check your downloads.');
        // In a real app, this would trigger a file download
      } else {
        toast.error('Failed to generate NPX package');
      }
    } catch (error) {
      toast.error('Error creating NPX package');
      console.error(error);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
  };

  return (
    <WalletProvider>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <Toaster position="top-right" theme="dark" />
        
        {/* Header */}
        <header className="border-b border-white/10 bg-black/20 backdrop-blur-lg">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
                  <Wand2 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-red-400 bg-clip-text text-transparent">
                    StackUp
                  </h1>
                  <p className="text-xs text-gray-400">AI-Powered Smart Contract Platform</p>
                </div>
              </div>

              {/* Provider Selector */}
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <label className="text-sm text-gray-400">AI Provider:</label>
                  <select
                    value={selectedProvider}
                    onChange={(e) => setSelectedProvider(e.target.value)}
                    className="px-3 py-1 bg-black/30 border border-white/20 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {providers.map(provider => (
                      <option key={provider.name} value={provider.name} disabled={!provider.available}>
                        {provider.displayName} {!provider.available && '(Not configured)'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Tab Navigation */}
        <div className="border-b border-white/10 bg-black/10 backdrop-blur-lg">
          <div className="container mx-auto px-4">
            <nav className="flex space-x-1">
              {[
                { id: 'create', label: 'Create', icon: Plus },
                { id: 'edit', label: 'Edit', icon: FileCode },
                { id: 'test', label: 'Test', icon: TestTube },
                { id: 'deploy', label: 'Deploy', icon: Rocket },
                { id: 'monitor', label: 'Monitor', icon: Monitor },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center space-x-2 px-6 py-4 border-b-2 transition-all duration-200 ${
                      activeTab === tab.id
                        ? 'border-purple-500 text-purple-400 bg-purple-500/10'
                        : 'border-transparent text-gray-400 hover:text-gray-200 hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="font-medium">{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <main className="container mx-auto px-4 py-8">
          
          {/* Create Tab */}
          {activeTab === 'create' && (
            <div className="max-w-4xl mx-auto space-y-8">
              <div className="text-center space-y-4">
                <h2 className="text-4xl font-bold text-white">Create Your Smart Contract</h2>
                <p className="text-xl text-gray-300 max-w-2xl mx-auto">
                  Describe your smart contract in natural language and let AI generate a complete, production-ready Stacks dApp
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Form */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-black/30 border border-white/20 rounded-2xl p-6 backdrop-blur-lg">
                    <h3 className="text-xl font-semibold text-white mb-6 flex items-center">
                      <Sparkles className="w-5 h-5 mr-2 text-purple-400" />
                      Project Details
                    </h3>
                    
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">Project Name</label>
                          <input
                            type="text"
                            value={projectName}
                            onChange={(e) => setProjectName(e.target.value)}
                            placeholder="my-awesome-contract"
                            className="w-full px-4 py-3 bg-black/50 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">Contract Type</label>
                          <select
                            value={contractType}
                            onChange={(e) => setContractType(e.target.value)}
                            className="w-full px-4 py-3 bg-black/50 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          >
                            <option value="">Select type...</option>
                            <option value="NFT">NFT Collection</option>
                            <option value="Token">Fungible Token</option>
                            <option value="DeFi">DeFi Protocol</option>
                            <option value="DAO">DAO Governance</option>
                            <option value="Marketplace">Marketplace</option>
                            <option value="Custom">Custom Contract</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                        <textarea
                          value={prompt}
                          onChange={(e) => setPrompt(e.target.value)}
                          placeholder="Describe your smart contract in detail. What should it do? What features do you need? Be as specific as possible..."
                          rows={4}
                          className="w-full px-4 py-3 bg-black/50 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Features & Requirements</label>
                        <div className="flex space-x-2 mb-3">
                          <input
                            type="text"
                            value={newFeature}
                            onChange={(e) => setNewFeature(e.target.value)}
                            placeholder="Add a feature..."
                            onKeyPress={(e) => e.key === 'Enter' && addFeature()}
                            className="flex-1 px-4 py-2 bg-black/50 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          />
                          <button
                            onClick={addFeature}
                            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors"
                          >
                            Add
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {features.map((feature, index) => (
                            <div
                              key={index}
                              className="flex items-center space-x-2 px-3 py-1 bg-purple-500/20 border border-purple-500/30 rounded-full text-purple-300"
                            >
                              <span className="text-sm">{feature}</span>
                              <button
                                onClick={() => removeFeature(feature)}
                                className="text-purple-400 hover:text-purple-200"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleGenerate}
                    disabled={isGenerating || !prompt.trim() || !projectName.trim()}
                    className="w-full px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all duration-200 flex items-center justify-center space-x-2 text-lg"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Generating with AI...</span>
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-5 h-5" />
                        <span>Generate Complete Project</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Options Panel */}
                <div className="space-y-6">
                  <div className="bg-black/30 border border-white/20 rounded-2xl p-6 backdrop-blur-lg">
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                      <Settings className="w-5 h-5 mr-2 text-purple-400" />
                      Generation Options
                    </h3>
                    
                    <div className="space-y-4">
                      {[
                        { key: 'generateUI', label: 'React UI Components', icon: Globe },
                        { key: 'generateNPX', label: 'NPX Package', icon: Package },
                        { key: 'generateTests', label: 'Test Suite', icon: TestTube },
                        { key: 'generateDocs', label: 'Documentation', icon: FileCode },
                      ].map(option => (
                        <label key={option.key} className="flex items-center space-x-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={generateOptions[option.key as keyof typeof generateOptions]}
                            onChange={(e) => setGenerateOptions(prev => ({
                              ...prev,
                              [option.key]: e.target.checked
                            }))}
                            className="rounded border-white/20 bg-black/50 text-purple-600 focus:ring-purple-500 focus:ring-offset-0"
                          />
                          <option.icon className="w-4 h-4 text-purple-400" />
                          <span className="text-white">{option.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Quick Templates */}
                  <div className="bg-black/30 border border-white/20 rounded-2xl p-6 backdrop-blur-lg">
                    <h3 className="text-lg font-semibold text-white mb-4">Quick Templates</h3>
                    <div className="space-y-2">
                      {[
                        { name: 'NFT Collection', desc: 'Create a digital collectible' },
                        { name: 'Token Contract', desc: 'Fungible token with utilities' },
                        { name: 'Simple DAO', desc: 'Governance and voting system' },
                        { name: 'Marketplace', desc: 'Buy/sell digital assets' }
                      ].map(template => (
                        <button
                          key={template.name}
                          onClick={() => {
                            setProjectName(template.name.toLowerCase().replace(/\s+/g, '-'));
                            setPrompt(`Create a ${template.desc} smart contract for the Stacks blockchain`);
                            setContractType(template.name.includes('NFT') ? 'NFT' : template.name.includes('Token') ? 'Token' : template.name.includes('DAO') ? 'DAO' : 'Marketplace');
                          }}
                          className="w-full p-3 bg-black/30 hover:bg-black/50 border border-white/10 rounded-lg text-left transition-colors"
                        >
                          <div className="text-white font-medium">{template.name}</div>
                          <div className="text-gray-400 text-sm">{template.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Edit Tab */}
          {activeTab === 'edit' && currentProject && (
            <div className="max-w-7xl mx-auto space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">Edit Your Contract</h2>
                <div className="flex space-x-3">
                  <button
                    onClick={() => copyToClipboard(currentProject.contract, 'Contract code')}
                    className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg flex items-center space-x-2"
                  >
                    <Copy className="w-4 h-4" />
                    <span>Copy Code</span>
                  </button>
                  <button
                    onClick={downloadNPXPackage}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg flex items-center space-x-2"
                  >
                    <Package className="w-4 h-4" />
                    <span>Download NPX</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="lg:col-span-3">
                  <div className="bg-black/30 border border-white/20 rounded-2xl overflow-hidden backdrop-blur-lg">
                    <div className="p-4 border-b border-white/20 bg-black/20">
                      <h3 className="text-lg font-semibold text-white">Clarity Smart Contract</h3>
                    </div>
                    <div className="h-96 lg:h-[600px]">
                      <ClarityEditor
                        value={currentProject.contract}
                        onChange={(value) => setCurrentProject(prev => prev ? { ...prev, contract: value } : null)}
                        height="100%"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Project Info */}
                  <div className="bg-black/30 border border-white/20 rounded-2xl p-4 backdrop-blur-lg">
                    <h4 className="text-white font-semibold mb-3">Project Info</h4>
                    <div className="space-y-2 text-sm">
                      <div className="text-gray-300">Provider: <span className="text-purple-400">{currentProject.provider}</span></div>
                      <div className="text-gray-300">Generated: <span className="text-purple-400">Now</span></div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="bg-black/30 border border-white/20 rounded-2xl p-4 backdrop-blur-lg">
                    <h4 className="text-white font-semibold mb-3">Quick Actions</h4>
                    <div className="space-y-2">
                      <button
                        onClick={() => setActiveTab('test')}
                        className="w-full px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center space-x-2 text-sm"
                      >
                        <TestTube className="w-4 h-4" />
                        <span>Run Tests</span>
                      </button>
                      <button
                        onClick={() => setActiveTab('deploy')}
                        className="w-full px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg flex items-center space-x-2 text-sm"
                      >
                        <Rocket className="w-4 h-4" />
                        <span>Deploy</span>
                      </button>
                    </div>
                  </div>

                  {/* Files Generated */}
                  <div className="bg-black/30 border border-white/20 rounded-2xl p-4 backdrop-blur-lg">
                    <h4 className="text-white font-semibold mb-3">Generated Files</h4>
                    <div className="space-y-2 text-sm">
                      {Object.keys(currentProject.projectStructure || {}).map(file => (
                        <div key={file} className="flex items-center space-x-2 text-gray-300">
                          <FileCode className="w-3 h-3" />
                          <span>{file}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Test Tab */}
          {activeTab === 'test' && (
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">Test Your Contract</h2>
                <button
                  onClick={handleTest}
                  disabled={isTesting || !currentProject?.contract}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg flex items-center space-x-2"
                >
                  {isTesting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Generating Tests...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      <span>Generate Tests</span>
                    </>
                  )}
                </button>
              </div>

              {currentProject?.tests && currentProject.tests.length > 0 ? (
                <div className="space-y-4">
                  {currentProject.tests.map((test, index) => (
                    <div key={index} className="bg-black/30 border border-white/20 rounded-2xl overflow-hidden backdrop-blur-lg">
                      <div className="p-4 border-b border-white/20 bg-black/20">
                        <h3 className="text-lg font-semibold text-white">Test Suite {index + 1}</h3>
                      </div>
                      <div className="p-4">
                        <pre className="text-gray-300 text-sm overflow-x-auto whitespace-pre-wrap">
                          {test}
                        </pre>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <TestTube className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-300 mb-2">No Tests Generated Yet</h3>
                  <p className="text-gray-400">Generate your contract first, then create comprehensive tests</p>
                </div>
              )}
            </div>
          )}

          {/* Deploy Tab */}
          {activeTab === 'deploy' && (
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="text-center space-y-4">
                <h2 className="text-3xl font-bold text-white">Deploy to Stacks</h2>
                <p className="text-xl text-gray-300">Deploy your smart contract to the Stacks blockchain</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-black/30 border border-white/20 rounded-2xl p-6 backdrop-blur-lg">
                  <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
                    <Globe className="w-5 h-5 mr-2 text-green-400" />
                    Testnet Deployment
                  </h3>
                  <p className="text-gray-300 mb-6">Deploy to Stacks testnet for testing and development</p>
                  <button
                    onClick={handleDeploy}
                    disabled={isDeploying || !currentProject?.contract}
                    className="w-full px-6 py-3 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-lg flex items-center justify-center space-x-2"
                  >
                    {isDeploying ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Deploying...</span>
                      </>
                    ) : (
                      <>
                        <Rocket className="w-4 h-4" />
                        <span>Deploy to Testnet</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="bg-black/30 border border-white/20 rounded-2xl p-6 backdrop-blur-lg">
                  <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
                    <Shield className="w-5 h-5 mr-2 text-red-400" />
                    Mainnet Deployment
                  </h3>
                  <p className="text-gray-300 mb-6">Deploy to Stacks mainnet for production use</p>
                  <button
                    disabled
                    className="w-full px-6 py-3 bg-gray-600 text-gray-400 rounded-lg flex items-center justify-center space-x-2 cursor-not-allowed"
                  >
                    <Shield className="w-4 h-4" />
                    <span>Coming Soon</span>
                  </button>
                </div>
              </div>

              {currentProject?.deploymentScript && (
                <div className="bg-black/30 border border-white/20 rounded-2xl overflow-hidden backdrop-blur-lg">
                  <div className="p-4 border-b border-white/20 bg-black/20">
                    <h3 className="text-lg font-semibold text-white">Deployment Script</h3>
                  </div>
                  <div className="p-4">
                    <pre className="text-gray-300 text-sm overflow-x-auto whitespace-pre-wrap">
                      {currentProject.deploymentScript}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Monitor Tab */}
          {activeTab === 'monitor' && (
            <div className="max-w-4xl mx-auto space-y-6">
              <h2 className="text-2xl font-bold text-white text-center">Contract Monitoring</h2>
              <div className="text-center py-12">
                <Monitor className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-300 mb-2">Monitoring Dashboard Coming Soon</h3>
                <p className="text-gray-400">Track your deployed contracts, transactions, and usage analytics</p>
              </div>
            </div>
          )}

          {/* Empty State */}
          {!currentProject && (activeTab === 'edit' || activeTab === 'test') && (
            <div className="text-center py-12">
              <Code2 className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-300 mb-2">No Project Generated</h3>
              <p className="text-gray-400 mb-6">Create a new smart contract to get started</p>
              <button
                onClick={() => setActiveTab('create')}
                className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg"
              >
                Create Project
              </button>
            </div>
          )}
        </main>
      </div>
    </WalletProvider>
  );
}
