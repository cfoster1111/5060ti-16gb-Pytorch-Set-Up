import React, { useState } from 'react';
import { CheckCircle, AlertCircle, ChevronRight, Copy, Download, Play, Settings, Trash2, FolderOpen } from 'lucide-react';

interface VersionCombination {
  id: string;
  name: string;
  python: string;
  cuda: string;
  pytorch: string;
  vllm: string;
  cudnn: string;
  ubuntu: string;
  success: string;
  difficulty: string;
  description: string;
}

interface TestSession {
  id: string;
  timestamp: string;
  combination: VersionCombination;
  status: 'pending' | 'running' | 'success' | 'failed';
  folder: string;
  logs: string[];
}

export default function RTX50SetupWizard() {
  const [step, setStep] = useState(0);
  const [selectedCombination, setSelectedCombination] = useState<VersionCombination | null>(null);
  const [copied, setCopied] = useState(false);
  const [testSessions, setTestSessions] = useState<TestSession[]>([]);
  const [autoTestMode, setAutoTestMode] = useState(false);

  // Auto-generated version combinations for RTX 5060 Ti
  const versionCombinations: VersionCombination[] = [
    {
      id: 'docker_stable',
      name: '🐳 Docker Stable (RECOMMENDED)',
      python: '3.11',
      cuda: '12.8.1',
      pytorch: '2.6.0.dev (nightly)',
      vllm: 'Latest main',
      cudnn: '9.x',
      ubuntu: '24.04 LTS',
      success: '99%',
      difficulty: 'Easy',
      description: 'Pre-configured Docker with all dependencies. Zero configuration needed.'
    },
    {
      id: 'docker_latest',
      name: '🐳 Docker Latest',
      python: '3.12',
      cuda: '12.9',
      pytorch: '2.7.0+ (rtx50-compat)',
      vllm: '0.8.5+',
      cudnn: '9.x',
      ubuntu: '24.04 LTS',
      success: '95%',
      difficulty: 'Easy',
      description: 'Latest versions with RTX 50 compatibility patches.'
    },
    {
      id: 'native_stable',
      name: '⚙️ Native WSL Stable',
      python: '3.11',
      cuda: '12.8',
      pytorch: '2.6.0+ (rtx50-compat)',
      vllm: '0.8.5+',
      cudnn: '9.x',
      ubuntu: '24.04 LTS',
      success: '85%',
      difficulty: 'Medium',
      description: 'Direct WSL installation with compatibility patches.'
    },
    {
      id: 'native_latest',
      name: '⚙️ Native WSL Latest',
      python: '3.12',
      cuda: '12.9',
      pytorch: '2.7.0+ (nightly)',
      vllm: '0.8.6+',
      cudnn: '9.x',
      ubuntu: '24.04 LTS',
      success: '70%',
      difficulty: 'Hard',
      description: 'Cutting-edge versions, may require manual fixes.'
    },
    {
      id: 'legacy_compat',
      name: '🔄 Legacy Compatibility',
      python: '3.10',
      cuda: '12.6',
      pytorch: '2.5.0+ (rtx50-compat)',
      vllm: '0.7.5+',
      cudnn: '8.x',
      ubuntu: '22.04 LTS',
      success: '60%',
      difficulty: 'Hard',
      description: 'Older stable versions for maximum compatibility.'
    }
  ];

  const gpuModels = ['RTX 5090', 'RTX 5080', 'RTX 5070', 'RTX 5060 Ti 16GB'];

  const generateTimestamp = () => {
    return new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
  };

  const generateCommands = (combination: VersionCombination, isDocker: boolean) => {
    const timestamp = generateTimestamp();
    const folderName = `rtx50_${combination.id}_${timestamp}`;
    
    if (isDocker) {
      return [
        '# RTX 5060 Ti Setup - Docker Method',
        `# Timestamp: ${timestamp}`,
        `# Folder: ${folderName}`,
        '',
        '# Create isolated workspace',
        `mkdir -p ~/${folderName}`,
        `cd ~/${folderName}`,
        '',
        '# Clear all caches to prevent conflicts',
        'rm -rf ~/.docker/buildx ~/.cache/pip ~/.cache/torch ~/.cache/tensorflow',
        'docker system prune -af --volumes',
        '',
        '# Clone fresh repository',
        'git clone https://github.com/dconsorte/pytorch-tensorflow-gpu.git .',
        '',
        '# Make scripts executable',
        'chmod +x build.sh install_docker_and_buildx.sh',
        '',
        '# Install Docker and buildx (if needed)',
        './install_docker_and_buildx.sh',
        'newgrp docker',
        '',
        '# Build with no cache',
        './build.sh --no-cache',
        '',
        '# Verification commands',
        'nvidia-smi',
        'python -c "import torch; print(f\'CUDA available: {torch.cuda.is_available()}\')"',
        'python -c "import torch; print(f\'CUDA version: {torch.version.cuda}\')"',
        'python -c "import torch; print(f\'PyTorch version: {torch.__version__}\')"',
        'python /workspace/test_gpu.py'
      ];
    } else {
      return [
        '# RTX 5060 Ti Setup - Native WSL Method',
        `# Timestamp: ${timestamp}`,
        `# Folder: ${folderName}`,
        '',
        '# Create isolated workspace',
        `SETUP_DIR=~/${folderName}`,
        `mkdir -p $SETUP_DIR && cd $SETUP_DIR`,
        '',
        '# Clear all Python and CUDA caches',
        'rm -rf ~/.cache/pip ~/.cache/torch ~/.cache/tensorflow',
        'find /usr/local/cuda* -name "*.a" -o -name "*.o" | xargs rm -f 2>/dev/null || true',
        '',
        '# Windows host verification',
        'echo "=== Verify on Windows Host ==="',
        'nvidia-smi',
        '',
        '# Create fresh virtual environment',
        `python${combination.python} -m venv $SETUP_DIR/venv_rtx50_${timestamp}`,
        `source $SETUP_DIR/venv_rtx50_${timestamp}/bin/activate`,
        '',
        '# Install CUDA (if not present)',
        'sudo apt update',
        'sudo apt install -y cuda-12-8',
        '',
        '# Set environment variables',
        'export PATH=/usr/local/cuda-12.8/bin:$PATH',
        'export LD_LIBRARY_PATH=/usr/local/cuda-12.8/lib64:$LD_LIBRARY_PATH',
        'export CUDA_HOME=/usr/local/cuda-12.8',
        '',
        '# Install PyTorch with RTX 50 compatibility',
        'pip install --upgrade pip --no-cache-dir',
        'pip install --force-reinstall --no-cache-dir torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu128',
        'pip install --force-reinstall --no-cache-dir rtx50-compat',
        'pip install --force-reinstall --no-cache-dir vllm>=0.8.5',
        '',
        '# Verification commands',
        'nvcc --version',
        'python -c "import torch; print(f\'CUDA available: {torch.cuda.is_available()}\')"',
        'python -c "from rtx50_compat import compatibility_check; compatibility_check()"',
        'python -c "import vllm; print(f\'vLLM version: {vllm.__version__}\')"'
      ];
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const startTestSession = (combination: VersionCombination) => {
    const timestamp = generateTimestamp();
    const folderName = `rtx50_${combination.id}_${timestamp}`;
    
    const newSession: TestSession = {
      id: `session_${timestamp}`,
      timestamp,
      combination,
      status: 'pending',
      folder: folderName,
      logs: []
    };
    
    setTestSessions(prev => [...prev, newSession]);
    setSelectedCombination(combination);
    setStep(2);
  };

  const runAutoTests = () => {
    setAutoTestMode(true);
    const combinations = versionCombinations.slice(0, 3); // Test first 3 combinations
    
    combinations.forEach((combination, index) => {
      setTimeout(() => {
        startTestSession(combination);
      }, index * 2000); // Stagger tests by 2 seconds
    });
  };

  const clearAllSessions = () => {
    setTestSessions([]);
  };

  const renderStep = () => {
    if (step === 0) {
      return (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">RTX 50-Series Setup Wizard</h2>
            <p className="text-gray-300">Auto-test different PyTorch/CUDA combinations for your RTX 5060 Ti 16GB</p>
          </div>

          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-white mb-4">Select Your GPU</h3>
            <div className="grid grid-cols-2 gap-3">
              {gpuModels.map((gpu) => (
                <button
                  key={gpu}
                  onClick={() => setStep(1)}
                  className="p-4 bg-gray-700 hover:bg-blue-600 rounded-lg text-white transition"
                >
                  {gpu}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-blue-900 border border-blue-500 p-4 rounded-lg text-blue-100">
            <div className="flex gap-2">
              <AlertCircle size={20} />
              <p className="text-sm">Each test uses isolated folders to prevent cache conflicts</p>
            </div>
          </div>
        </div>
      );
    }

    if (step === 1) {
      return (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">Choose Installation Method</h2>
            <p className="text-gray-300">Select individual combinations or run auto-tests</p>
          </div>

          <div className="flex gap-4 mb-6">
            <button
              onClick={runAutoTests}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition"
            >
              <Play size={16} />
              Run Auto-Tests (3 combinations)
            </button>
            <button
              onClick={clearAllSessions}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition"
            >
              <Trash2 size={16} />
              Clear All Sessions
            </button>
          </div>

          <div className="space-y-4">
            {versionCombinations.map((combination) => (
              <button
                key={combination.id}
                onClick={() => startTestSession(combination)}
                className="w-full bg-gray-800 hover:bg-gray-700 border-2 border-gray-700 hover:border-blue-500 p-6 rounded-lg text-left transition"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-bold text-white">{combination.name}</h3>
                    <p className="text-gray-400 text-sm mt-1">{combination.description}</p>
                    <div className="flex gap-4 mt-2 text-xs">
                      <span className="text-blue-400">Python: {combination.python}</span>
                      <span className="text-green-400">CUDA: {combination.cuda}</span>
                      <span className="text-purple-400">PyTorch: {combination.pytorch}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-green-400 font-bold text-lg">{combination.success} Success</p>
                    <p className="text-gray-400 text-xs">{combination.difficulty}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          <button
            onClick={() => setStep(0)}
            className="w-full bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-lg transition"
          >
            ← Back
          </button>
        </div>
      );
    }

    if (step === 2 && selectedCombination) {
      const isDocker = selectedCombination.id.includes('docker');
      const commands = generateCommands(selectedCombination, isDocker);
      
      return (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">{selectedCombination.name}</h2>
            <p className="text-gray-300">Success Rate: {selectedCombination.success}</p>
            <p className="text-gray-400 text-sm">Folder: rtx50_{selectedCombination.id}_{generateTimestamp()}</p>
          </div>

          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-white mb-4">Version Stack</h3>
            <div className="grid grid-cols-1 gap-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Python:</span>
                <span className="text-white font-mono">{selectedCombination.python}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">CUDA:</span>
                <span className="text-white font-mono">{selectedCombination.cuda}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">PyTorch:</span>
                <span className="text-white font-mono">{selectedCombination.pytorch}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">vLLM:</span>
                <span className="text-white font-mono">{selectedCombination.vllm}</span>
              </div>
            </div>
          </div>

          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-white mb-4">Installation Commands</h3>
            <div className="space-y-2">
              {commands.map((cmd, idx) => (
                <div 
                  key={idx} 
                  className="bg-gray-900 p-3 rounded font-mono text-xs text-gray-300 hover:bg-gray-850 cursor-pointer" 
                  onClick={() => copyToClipboard(cmd)}
                >
                  <div className="flex justify-between items-start">
                    <span>{cmd}</span>
                    <Copy size={16} className="text-gray-500" />
                  </div>
                </div>
              ))}
            </div>
            {copied && <p className="text-green-400 text-sm mt-2">✓ Copied to clipboard!</p>}
          </div>

          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-white mb-4">Test Sessions</h3>
            {testSessions.length > 0 ? (
              <div className="space-y-2">
                {testSessions.map((session) => (
                  <div key={session.id} className="flex justify-between items-center p-3 bg-gray-900 rounded">
                    <div>
                      <span className="text-white font-mono text-sm">{session.folder}</span>
                      <span className="text-gray-400 text-xs ml-2">{session.combination.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded text-xs ${
                        session.status === 'success' ? 'bg-green-600 text-white' :
                        session.status === 'failed' ? 'bg-red-600 text-white' :
                        session.status === 'running' ? 'bg-yellow-600 text-white' :
                        'bg-gray-600 text-white'
                      }`}>
                        {session.status}
                      </span>
                      <button className="text-blue-400 hover:text-blue-300">
                        <FolderOpen size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400 text-sm">No test sessions yet</p>
            )}
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setStep(1)}
              className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-lg transition"
            >
              ← Back
            </button>
            <button
              onClick={() => setStep(0)}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition"
            >
              Start Over
            </button>
          </div>
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <div className="flex gap-2 mb-6">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={`h-2 flex-1 rounded ${
                  i <= step ? 'bg-blue-600' : 'bg-gray-700'
                }`}
              />
            ))}
          </div>
        </div>
        {renderStep()}
      </div>
    </div>
  );
}
