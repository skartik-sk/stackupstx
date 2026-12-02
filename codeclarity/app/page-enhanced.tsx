'use client';

import { useState } from 'react';
import { ClarityEditor } from './components/editor/ClarityEditor';
import { WalletProvider } from './components/wallet/WalletProvider';
import { useStore } from './store/useStore';
import { 
  Code2, 
  Sparkles, 
  Rocket, 
  TestTube, 
  Download, 
  Globe,
  Settings,
  ChevronRight,
  Zap,
  Shield,
  Package,
  Play,
  Save,
  Monitor,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { toast, Toaster } from 'sonner';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState('generate');
  const [aiProvider, setAiProvider] = useState<'openai' | 'gemini' | 'claude'>('gemini');
  const [apiKey, setApiKey] = useState('');
  const [projectName, setProjectName] = useState('');
  const [prompt, setPrompt] = useState('');
  const [contractType, setContractType] = useState('');
  const [features, setFeatures] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [generatedPackage, setGeneratedPackage] = useState<any>(null);

  const { 
    contractCode,
    setContractCode,
    testResults,
    setTestResults,
    deploymentStatus,
    setDeploymentStatus,
    isTestRunning,
    setIsTestRunning
  } = useStore();

  const handleGenerate = async () => {
    if (!prompt || !apiKey) {
      toast.error('Please provide a prompt and API key');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/generate-enhanced', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          contractType,
          features,
          aiProvider,
          apiKey,
          projectName: projectName || 'my-contract',
          generatePackage: true,
          description: `Generated Stacks dApp: ${projectName || 'my-contract'}`
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        setContractCode(result.data.contract);
        setGeneratedPackage(result.data.packageInfo);
        toast.success('Contract generated successfully!');
        setActiveTab('code');
      } else {
        toast.error(`Generation failed: ${result.error}`);
      }
    } catch (error) {
      console.error('Generation failed:', error);
      toast.error('Generation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeploy = async () => {
    if (!contractCode) {
      toast.error('Please generate a contract first');
      return;
    }

    setLoading(true);
    setDeploymentStatus('deploying');
    
    try {
      const response = await fetch('/api/deploy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contract: contractCode,
          contractName: projectName || 'my-contract',
          network: 'testnet'
        }),
      });

      const result = await response.json();
      if (result.success) {
        setDeploymentStatus('deployed');
        toast.success('Contract deployed successfully!');
      } else {
        setDeploymentStatus('error');
        toast.error('Deployment failed');
      }
      setActiveTab('deploy');
    } catch (error) {
      console.error('Deployment failed:', error);
      setDeploymentStatus('error');
      toast.error('Deployment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleTest = async () => {
    if (!contractCode) {
      toast.error('Please generate a contract first');
      return;
    }

    setIsTestRunning(true);
    try {
      const response = await fetch('/api/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contract: contractCode,
          contractName: projectName || 'my-contract'
        }),
      });

      const result = await response.json();
      if (result.success) {
        setTestResults(result.results || []);
        toast.success('Tests completed successfully!');
      } else {
        toast.error('Testing failed');
      }
      setActiveTab('test');
    } catch (error) {
      console.error('Testing failed:', error);
      toast.error('Testing failed. Please try again.');
    } finally {
      setIsTestRunning(false);
    }
  };

  const tabs = [
    { id: 'generate', label: 'Generate', icon: Sparkles },
    { id: 'code', label: 'Code', icon: Code2 },
    { id: 'test', label: 'Test', icon: TestTube },
    { id: 'deploy', label: 'Deploy', icon: Rocket },
    { id: 'package', label: 'Package', icon: Download },
  ];

  return (
    <WalletProvider>
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100">
        <Toaster position="top-right" />
        
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  CodeClarity
                </h1>
                <span className="text-sm text-gray-500">AI-Powered Stacks Development</span>
              </div>
              
              <div className="flex items-center space-x-4">
                <button className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <Settings className="w-4 h-4" />
                  <span>Settings</span>
                </button>
                <button className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all">
                  <Globe className="w-4 h-4" />
                  <span>Connect Wallet</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="py-16 text-center">
          <div className="container mx-auto px-4">
            <h2 className="text-5xl font-bold text-gray-900 mb-6">
              Build Stacks dApps with{' '}
              <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                AI Power
              </span>
            </h2>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Generate, test, and deploy complete Stacks applications with smart contracts, 
              UI components, and NPX packages - all powered by AI and ready for production.
            </p>
            
            <div className="flex items-center justify-center space-x-8 mb-12">
              <div className="flex items-center space-x-2">
                <Shield className="w-6 h-6 text-green-500" />
                <span className="text-gray-700">Secure Contracts</span>
              </div>
              <div className="flex items-center space-x-2">
                <TestTube className="w-6 h-6 text-blue-500" />
                <span className="text-gray-700">Auto Testing</span>
              </div>
              <div className="flex items-center space-x-2">
                <Package className="w-6 h-6 text-purple-500" />
                <span className="text-gray-700">NPX Ready</span>
              </div>
            </div>
          </div>
        </section>

        {/* Tab Navigation */}
        <div className="container mx-auto px-4 mb-8">
          <div className="flex justify-center">
            <div className="bg-white rounded-xl shadow-sm border p-2 flex space-x-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center space-x-2 px-6 py-3 rounded-lg transition-all ${
                      activeTab === tab.id
                        ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-md'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="font-medium">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Main Interface */}
        <div className="container mx-auto px-4 pb-16">
          {/* Generate Tab */}
          {activeTab === 'generate' && (
            <div className="bg-white rounded-2xl shadow-xl border p-8">
              <h3 className="text-2xl font-bold mb-6">AI-Powered Contract Generation</h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                  {/* AI Provider Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      AI Provider
                    </label>
                    <select
                      value={aiProvider}
                      onChange={(e) => setAiProvider(e.target.value as any)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="gemini">Google Gemini (Free)</option>
                      <option value="openai">OpenAI GPT-4</option>
                      <option value="claude">Anthropic Claude</option>
                    </select>
                  </div>

                  {/* API Key */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      API Key
                    </label>
                    <input
                      type="password"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="Enter your API key"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>

                  {/* Project Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Project Name
                    </label>
                    <input
                      type="text"
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      placeholder="my-awesome-contract"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>

                  {/* Contract Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Contract Type
                    </label>
                    <select
                      value={contractType}
                      onChange={(e) => setContractType(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="">Select a type...</option>
                      <option value="token">Fungible Token (SIP-010)</option>
                      <option value="nft">Non-Fungible Token (SIP-009)</option>
                      <option value="defi">DeFi Protocol</option>
                      <option value="dao">DAO Governance</option>
                      <option value="marketplace">NFT Marketplace</option>
                      <option value="custom">Custom Contract</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-6">
                  {/* Contract Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Contract Description
                    </label>
                    <textarea
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="Describe what your smart contract should do..."
                      rows={8}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                    />
                  </div>

                  {/* Features */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Additional Features
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        'Access Control',
                        'Pausable',
                        'Upgradeable',
                        'Multi-sig',
                        'Time Lock',
                        'Royalties'
                      ].map((feature) => (
                        <label key={feature} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={features.includes(feature)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFeatures([...features, feature]);
                              } else {
                                setFeatures(features.filter(f => f !== feature));
                              }
                            }}
                            className="rounded border-gray-300"
                          />
                          <span className="text-sm text-gray-700">{feature}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex justify-center">
                <button
                  onClick={handleGenerate}
                  disabled={loading || !prompt || !apiKey}
                  className="px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 transition-all"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Generating...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      <span>Generate Complete dApp</span>
                      <ChevronRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Code Tab */}
          {activeTab === 'code' && (
            <div className="bg-white rounded-2xl shadow-xl border p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold">Generated Smart Contract</h3>
                <div className="flex space-x-2">
                  <button className="flex items-center space-x-2 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                    <Save className="w-4 h-4" />
                    <span>Save</span>
                  </button>
                  <button
                    onClick={handleTest}
                    className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Play className="w-4 h-4" />
                    <span>Run Tests</span>
                  </button>
                </div>
              </div>
              <ClarityEditor 
                value={contractCode}
                onChange={(value) => setContractCode(value || '')}
                height="600px"
              />
            </div>
          )}

          {/* Test Tab */}
          {activeTab === 'test' && (
            <div className="bg-white rounded-2xl shadow-xl border p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold">Contract Testing</h3>
                <button
                  onClick={handleTest}
                  disabled={isTestRunning || !contractCode}
                  className="flex items-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isTestRunning ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Running Tests...</span>
                    </>
                  ) : (
                    <>
                      <TestTube className="w-5 h-5" />
                      <span>Run All Tests</span>
                    </>
                  )}
                </button>
              </div>

              {testResults.length > 0 ? (
                <div className="space-y-3">
                  {testResults.map((result) => (
                    <div
                      key={result.id}
                      className={`p-4 rounded-lg border ${
                        result.status === 'passed'
                          ? 'bg-green-50 border-green-200'
                          : 'bg-red-50 border-red-200'
                      }`}
                    >
                      <div className="flex items-center space-x-2">
                        {result.status === 'passed' ? (
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        ) : (
                          <AlertCircle className="w-5 h-5 text-red-500" />
                        )}
                        <span className="font-medium">{result.testName}</span>
                        <span className="text-sm text-gray-500">
                          ({result.executionTime}ms)
                        </span>
                      </div>
                      {result.output && (
                        <p className="mt-2 text-sm text-gray-600">{result.output}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <TestTube className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No test results yet. Click "Run All Tests" to start testing your contract.</p>
                </div>
              )}
            </div>
          )}

          {/* Deploy Tab */}
          {activeTab === 'deploy' && (
            <div className="bg-white rounded-2xl shadow-xl border p-8">
              <h3 className="text-2xl font-bold mb-6">Contract Deployment</h3>
              
              {deploymentStatus === 'idle' && (
                <div className="space-y-6">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Contract Name</h4>
                    <p className="font-mono text-gray-700">{projectName || 'my-contract'}</p>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Network</h4>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-lg">
                      <option value="testnet">Testnet</option>
                      <option value="mainnet">Mainnet</option>
                    </select>
                  </div>
                  
                  <div className="flex justify-center">
                    <button
                      onClick={handleDeploy}
                      disabled={!contractCode}
                      className="px-8 py-4 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-lg hover:from-orange-700 hover:to-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 transition-all"
                    >
                      <Rocket className="w-5 h-5" />
                      <span>Deploy to Testnet</span>
                    </button>
                  </div>
                </div>
              )}
              
              {deploymentStatus === 'deploying' && (
                <div className="flex flex-col items-center justify-center py-12">
                  <Loader2 className="w-16 h-16 animate-spin text-orange-500 mb-4" />
                  <p className="text-xl font-medium">Deploying your contract...</p>
                  <p className="text-gray-500 mt-2">This may take a few moments</p>
                </div>
              )}
              
              {deploymentStatus === 'deployed' && (
                <div className="text-center py-8">
                  <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <h4 className="text-xl font-semibold mb-2">Contract Deployed!</h4>
                  <p className="text-gray-600 mb-6">Your contract has been successfully deployed to the Stacks testnet.</p>
                  <button className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 mx-auto transition-colors">
                    <Monitor className="w-4 h-4" />
                    <span>View on Explorer</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Package Tab */}
          {activeTab === 'package' && (
            <div className="bg-white rounded-2xl shadow-xl border p-8">
              <h3 className="text-2xl font-bold mb-6">NPX Package</h3>
              {generatedPackage ? (
                <div className="space-y-6">
                  <div className="bg-gray-900 rounded-lg p-6">
                    <h4 className="text-white font-semibold mb-3">Installation Command:</h4>
                    <code className="block bg-black text-green-400 px-4 py-3 rounded font-mono">
                      {generatedPackage.installCommand}
                    </code>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h4 className="font-semibold mb-3">Package Structure:</h4>
                    <pre className="text-sm text-gray-700 font-mono">
                      {generatedPackage.projectStructure?.slice(0, 15).join('\n')}
                      {generatedPackage.projectStructure?.length > 15 && '\n...'}
                    </pre>
                  </div>
                  
                  <div className="flex justify-center">
                    <button className="flex items-center space-x-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                      <Download className="w-4 h-4" />
                      <span>Download Package</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Generate a contract first to create an NPX package</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </WalletProvider>
  );
}
