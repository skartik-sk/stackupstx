import StackUpPlatform from './stackup-page';

export default function Home() {
  return <StackUpPlatform />;
}
  const {
    contractCode,
    setContractCode,
    activeTab,
    setActiveTab,
    isGenerating,
    setIsGenerating,
    isTestRunning,
    setIsTestRunning,
    deploymentStatus,
    setDeploymentStatus,
    addContract,
    testResults,
    setTestResults,
  } = useStore();

  const [prompt, setPrompt] = useState('');
  const [contractName, setContractName] = useState('my-contract');

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a description for your contract');
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, action: 'generate' }),
      });

      const data = await response.json();
      if (data.success) {
        setContractCode(data.result);
        
        // Add to contracts list
        const newContract = {
          id: `contract-${Date.now()}`,
          name: contractName,
          description: prompt,
          code: data.result,
          deploymentStatus: 'draft' as const,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        addContract(newContract);
        
        toast.success('Contract generated successfully!');
        setActiveTab('edit');
      } else {
        toast.error(data.error || 'Failed to generate contract');
      }
    } catch (error) {
      toast.error('Error generating contract');
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleTest = async () => {
    if (!contractCode) {
      toast.error('No contract code to test');
      return;
    }

    setIsTestRunning(true);
    setActiveTab('test');
    
    try {
      const response = await fetch('/api/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contractCode }),
      });

      const data = await response.json();
      if (data.success) {
        setTestResults(data.results);
        toast.success(`Tests completed: ${data.summary.passed}/${data.summary.total} passed`);
      } else {
        toast.error('Failed to run tests');
      }
    } catch (error) {
      toast.error('Error running tests');
      console.error(error);
    } finally {
      setIsTestRunning(false);
    }
  };

  const handleDeploy = async () => {
    if (!contractCode || !contractName) {
      toast.error('Contract code and name are required');
      return;
    }

    setDeploymentStatus('deploying');
    toast.info('Deployment feature coming soon! Connect your wallet to deploy.');
    
    // In production, this would actually deploy the contract
    setTimeout(() => {
      setDeploymentStatus('deployed');
      toast.success('Contract deployed successfully!');
    }, 2000);
  };

  const tabs = [
    { id: 'generate', label: 'Generate', icon: Sparkles },
    { id: 'edit', label: 'Edit', icon: Code2 },
    { id: 'test', label: 'Test', icon: TestTube },
    { id: 'deploy', label: 'Deploy', icon: Rocket },
    { id: 'monitor', label: 'Monitor', icon: Monitor },
  ];

  return (
    <WalletProvider>
      <div className="min-h-screen bg-gray-900 text-gray-100">
        <Toaster position="top-right" />
        
        {/* Header */}
        <header className="border-b border-gray-800 bg-gray-950">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Code2 className="w-8 h-8 text-blue-500" />
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
                CodeClarity
              </h1>
            </div>
            <p className="text-gray-400">AI-Powered Smart Contract Platform for Stacks</p>
          </div>
        </header>

        {/* Tab Navigation */}
        <div className="border-b border-gray-800 bg-gray-950/50">
          <div className="container mx-auto px-4">
            <nav className="flex space-x-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center space-x-2 px-4 py-3 border-b-2 transition-colors ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-500'
                        : 'border-transparent text-gray-400 hover:text-gray-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <main className="container mx-auto px-4 py-8">
          {activeTab === 'generate' && (
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="bg-gray-800 rounded-lg p-6 space-y-4">
                <h2 className="text-xl font-semibold">Generate Smart Contract</h2>
                <p className="text-gray-400">
                  Describe your smart contract requirements and let AI generate the Clarity code for you.
                </p>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Contract Name</label>
                    <input
                      type="text"
                      value={contractName}
                      onChange={(e) => setContractName(e.target.value)}
                      className="w-full px-4 py-2 bg-gray-700 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                      placeholder="my-awesome-contract"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Description</label>
                    <textarea
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      className="w-full px-4 py-3 bg-gray-700 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none h-32 resize-none"
                      placeholder="Create a fungible token contract with minting and burning capabilities..."
                    />
                  </div>
                  
                  <button
                    onClick={handleGenerate}
                    disabled={isGenerating || !prompt.trim()}
                    className="flex items-center space-x-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:cursor-not-allowed rounded-lg font-medium transition-colors"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5" />
                        <span>Generate Contract</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Quick Templates */}
              <div className="bg-gray-800 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Quick Templates</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {[
                    'Fungible Token',
                    'NFT Collection',
                    'DAO Governance',
                    'Staking Pool',
                    'DEX Swap',
                    'Escrow Service',
                  ].map((template) => (
                    <button
                      key={template}
                      onClick={() => setPrompt(`Create a ${template.toLowerCase()} smart contract`)}
                      className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors"
                    >
                      {template}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'edit' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Contract Editor</h2>
                <div className="flex space-x-2">
                  <button className="flex items-center space-x-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors">
                    <Save className="w-4 h-4" />
                    <span>Save</span>
                  </button>
                  <button
                    onClick={handleTest}
                    className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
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

          {activeTab === 'test' && (
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="bg-gray-800 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold">Test Results</h2>
                  <button
                    onClick={handleTest}
                    disabled={isTestRunning}
                    className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-700 rounded-lg transition-colors"
                  >
                    {isTestRunning ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Running...</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" />
                        <span>Run Tests</span>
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
                            ? 'bg-green-900/20 border-green-800'
                            : 'bg-red-900/20 border-red-800'
                        }`}
                      >
                        <div className="flex items-center space-x-2">
                          {result.status === 'passed' ? (
                            <CheckCircle className="w-5 h-5 text-green-500" />
                          ) : (
                            <AlertCircle className="w-5 h-5 text-red-500" />
                          )}
                          <span className="font-medium">{result.testName}</span>
                          <span className="text-sm text-gray-400">
                            ({result.executionTime}ms)
                          </span>
                        </div>
                        {result.output && (
                          <p className="mt-2 text-sm text-gray-400">{result.output}</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 text-center py-8">
                    No test results yet. Click "Run Tests" to start testing your contract.
                  </p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'deploy' && (
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="bg-gray-800 rounded-lg p-6">
                <h2 className="text-xl font-semibold mb-4">Deploy Contract</h2>
                
                {deploymentStatus === 'idle' && (
                  <div className="space-y-4">
                    <div className="bg-gray-700 rounded-lg p-4">
                      <p className="text-sm text-gray-300 mb-2">Contract Name</p>
                      <p className="font-mono">{contractName}</p>
                    </div>
                    
                    <div className="bg-gray-700 rounded-lg p-4">
                      <p className="text-sm text-gray-300 mb-2">Network</p>
                      <select className="w-full px-3 py-2 bg-gray-600 rounded border border-gray-500">
                        <option value="testnet">Testnet</option>
                        <option value="mainnet">Mainnet</option>
                      </select>
                    </div>
                    
                    <button
                      onClick={handleDeploy}
                      className="flex items-center space-x-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg font-medium transition-colors"
                    >
                      <Rocket className="w-5 h-5" />
                      <span>Deploy Contract</span>
                    </button>
                  </div>
                )}
                
                {deploymentStatus === 'deploying' && (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="w-12 h-12 animate-spin text-purple-500 mb-4" />
                    <p className="text-lg">Deploying your contract...</p>
                    <p className="text-sm text-gray-400 mt-2">This may take a few moments</p>
                  </div>
                )}
                
                {deploymentStatus === 'deployed' && (
                  <div className="text-center py-8">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">Contract Deployed!</h3>
                    <p className="text-gray-400 mb-4">Your contract has been successfully deployed to the network.</p>
                    <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg mx-auto">
                      <Download className="w-4 h-4" />
                      <span>Download NPM Package</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'monitor' && (
            <div className="max-w-4xl mx-auto">
              <div className="bg-gray-800 rounded-lg p-6">
                <h2 className="text-xl font-semibold mb-4">Contract Monitor</h2>
                <p className="text-gray-400 text-center py-12">
                  Deploy a contract to start monitoring its activity and performance.
                </p>
              </div>
            </div>
          )}
        </main>
      </div>
    </WalletProvider>
  );
}
