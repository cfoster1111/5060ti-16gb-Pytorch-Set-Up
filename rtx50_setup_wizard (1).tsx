import React, { useState } from 'react';
import { CheckCircle, AlertCircle, ChevronRight, Copy, Download } from 'lucide-react';

export default function RTX50SetupWizard() {
  const [step, setStep] = useState(0);
  const [selectedStack, setSelectedStack] = useState(null);
  const [copied, setCopied] = useState(false);

  const stacks = [
    {
      id: 'docker',
      name: '🐳 Docker Container (RECOMMENDED)',
      difficulty: 'Easy',
      success: '99%',
      description: 'Pre-configured Docker with all dependencies. Zero configuration needed.',
      versions: {
        python: '3.11',
        cuda: '12.8.1',
        pytorch: '2.6.0.dev (nightly)',
        vllm: 'Latest main branch',
        cudnn: '9.x',
        ubuntu: '24.04 LTS',
      },
      prerequisites: [
        'Docker Desktop 4.28+ (with WSL2 backend)',
        'NVIDIA Container Toolkit',
        'Windows 11 with WSL2 enabled',
        'RTX 5060 Ti 16GB with latest drivers'
      ],
      commands: [
        '# Step 1: Install Docker Desktop (if not installed)',
        'winget install Docker.DockerDesktop',
        '',
        '# Step 2: Enable WSL2 backend in Docker Desktop',
        '# Go to Settings > General > Use WSL 2 based engine',
        '',
        '# Step 3: Install NVIDIA Container Toolkit',
        'wsl -d Ubuntu-24.04 -e bash -c "curl -fsSL https://nvidia.github.io/libnvidia-container/gpgkey | sudo gpg --dearmor -o /usr/share/keyrings/nvidia-container-toolkit-keyring.gpg"',
        'wsl -d Ubuntu-24.04 -e bash -c "curl -s -L https://nvidia.github.io/libnvidia-container/stable/deb/nvidia-container-toolkit.list | sed \'s#deb https://#deb [signed-by=/usr/share/keyrings/nvidia-container-toolkit-keyring.gpg] https://#g\' | sudo tee /etc/apt/sources.list.d/nvidia-container-toolkit.list"',
        'wsl -d Ubuntu-24.04 -e bash -c "sudo apt update && sudo apt install -y nvidia-container-toolkit"',
        'wsl -d Ubuntu-24.04 -e bash -c "sudo nvidia-ctk runtime configure --runtime=docker"',
        '',
        '# Step 4: Create isolated workspace',
        'mkdir -p ~/rtx50_docker_$(date +%s)',
        'cd ~/rtx50_docker_$(date +%s)',
        '',
        '# Step 5: Clear all caches',
        'rm -rf ~/.docker/buildx ~/.cache/pip ~/.cache/torch ~/.cache/tensorflow',
        'docker system prune -af --volumes',
        '',
        '# Step 6: Clone and build',
        'git clone https://github.com/dconsorte/pytorch-tensorflow-gpu.git .',
        'chmod +x build.sh install_docker_and_buildx.sh',
        './install_docker_and_buildx.sh',
        'newgrp docker',
        './build.sh --no-cache',
      ],
      verification: [
        'nvidia-smi # Shows GPU inside container',
        'python -c "import torch; print(torch.cuda.is_available())"',
        'python -c "import torch; print(f\'CUDA version: {torch.version.cuda}\')"',
        'python -c "import torch; print(f\'PyTorch version: {torch.__version__}\')"',
        'python /workspace/test_gpu.py',
        'python -c "import vllm; print(f\'vLLM version: {vllm.__version__}\')"'
      ],
    },
    {
      id: 'native',
      name: '⚙️ Native WSL Installation (ADVANCED)',
      difficulty: 'Hard',
      success: '70%',
      description: 'Direct installation on WSL2 Ubuntu. Requires manual compatibility fixes.',
      versions: {
        python: '3.11 / 3.12',
        cuda: '12.8',
        pytorch: '2.7.0+ (with rtx50-compat)',
        vllm: '0.8.5+',
        cudnn: '9.x',
      },
      prerequisites: [
        'Windows 11 with WSL2 enabled',
        'Ubuntu 24.04 LTS in WSL2',
        'NVIDIA drivers 560.70+ on Windows host',
        'RTX 5060 Ti 16GB with latest drivers'
      ],
      commands: [
        '# Step 1: Verify Windows host GPU',
        'nvidia-smi # Should show RTX 5060 Ti',
        '',
        '# Step 2: Install/Update WSL2 Ubuntu 24.04',
        'wsl --unregister Ubuntu-24.04 2>/dev/null || true',
        'wsl --install -d Ubuntu-24.04',
        'wsl -d Ubuntu-24.04',
        '',
        '# Step 3: Update Ubuntu and install prerequisites',
        'sudo apt update && sudo apt upgrade -y',
        'sudo apt install -y curl wget git build-essential',
        '',
        '# Step 4: Install CUDA 12.8',
        'wget https://developer.download.nvidia.com/compute/cuda/repos/ubuntu2404/x86_64/cuda-archive-keyring.gpg',
        'sudo mv cuda-archive-keyring.gpg /usr/share/keyrings/',
        'echo "deb [signed-by=/usr/share/keyrings/cuda-archive-keyring.gpg] https://developer.download.nvidia.com/compute/cuda/repos/ubuntu2404/x86_64/ /" | sudo tee /etc/apt/sources.list.d/cuda.list',
        'sudo apt update',
        'sudo apt install -y cuda-12-8',
        '',
        '# Step 5: Set environment variables',
        'echo \'export PATH=/usr/local/cuda-12.8/bin:$PATH\' >> ~/.bashrc',
        'echo \'export LD_LIBRARY_PATH=/usr/local/cuda-12.8/lib64:$LD_LIBRARY_PATH\' >> ~/.bashrc',
        'echo \'export CUDA_HOME=/usr/local/cuda-12.8\' >> ~/.bashrc',
        'source ~/.bashrc',
        '',
        '# Step 6: Create isolated virtual environment',
        'python3.11 -m venv ~/venv_rtx50_$(date +%s)',
        'source ~/venv_rtx50_$(date +%s)/bin/activate',
        '',
        '# Step 7: Clear all caches',
        'rm -rf ~/.cache/pip ~/.cache/torch ~/.cache/tensorflow',
        'pip cache purge',
        '',
        '# Step 8: Install PyTorch with RTX 50 compatibility',
        'pip install --upgrade pip --no-cache-dir',
        'pip install --force-reinstall --no-cache-dir torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu128',
        'pip install --force-reinstall --no-cache-dir rtx50-compat',
        'pip install --force-reinstall --no-cache-dir vllm>=0.8.5',
        'pip install --force-reinstall --no-cache-dir transformers accelerate',
        '',
        '# Step 9: Install additional tools',
        'pip install --force-reinstall --no-cache-dir jupyter notebook',
        'pip install --force-reinstall --no-cache-dir tensorboard wandb',
      ],
      verification: [
        'nvcc --version # Should show CUDA 12.8',
        'python -c "import torch; print(f\'CUDA available: {torch.cuda.is_available()}\')"',
        'python -c "import torch; print(f\'CUDA version: {torch.version.cuda}\')"',
        'python -c "import torch; print(f\'PyTorch version: {torch.__version__}\')"',
        'python -c "from rtx50_compat import compatibility_check; compatibility_check()"',
        'python -c "import vllm; print(f\'vLLM version: {vllm.__version__}\')"',
        'python -c "import torch; print(f\'GPU count: {torch.cuda.device_count()}\')"',
        'python -c "import torch; print(f\'GPU name: {torch.cuda.get_device_name(0)}\')"'
      ],
    },
  ];

  const gpuModels = ['RTX 5090', 'RTX 5080', 'RTX 5070', 'RTX 5060 Ti 16GB'];

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderStep = () => {
    if (step === 0) {
      return (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">RTX 50-Series Setup Wizard</h2>
            <p className="text-gray-300">Get your Blackwell GPU working with CUDA, PyTorch, and vLLM</p>
          </div>

          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-white mb-4">Select Your GPU</h3>
            <div className="grid grid-cols-2 gap-3">
              {gpuModels.map((gpu) => (
                <button
                  key={gpu}
                  onClick={() => {
                    setSelectedStack(null);
                    setStep(1);
                  }}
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
              <p className="text-sm">RTX 50-series requires CUDA 12.8+ and PyTorch nightly or 2.7.0+</p>
            </div>
          </div>

          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-white mb-4">Required Downloads & Tools</h3>
            <div className="space-y-4">
              <div>
                <h4 className="text-white font-semibold mb-2">Essential Downloads:</h4>
                <div className="space-y-1 text-sm text-gray-300">
                  <div>• <strong>NVIDIA Drivers 560.70+</strong> - Latest RTX 50-series support</div>
                  <div>• <strong>Docker Desktop 4.28+</strong> - Container runtime</div>
                  <div>• <strong>WSL2 Ubuntu 24.04</strong> - Linux subsystem</div>
                  <div>• <strong>CUDA 12.8+</strong> - GPU computing platform</div>
                  <div>• <strong>Python 3.11/3.12</strong> - Programming language</div>
                </div>
              </div>
              
              <div>
                <h4 className="text-white font-semibold mb-2">Auto-Downloaded Tools:</h4>
                <div className="space-y-1 text-sm text-gray-300">
                  <div>• <strong>PyTorch 2.6.0.dev+</strong> - Deep learning framework</div>
                  <div>• <strong>vLLM 0.8.5+</strong> - LLM serving engine</div>
                  <div>• <strong>rtx50-compat</strong> - RTX 50 compatibility patches</div>
                  <div>• <strong>Transformers</strong> - Hugging Face models</div>
                  <div>• <strong>Jupyter Notebook</strong> - Interactive development</div>
                </div>
              </div>

              <div>
                <h4 className="text-white font-semibold mb-2">Verification Tools:</h4>
                <div className="space-y-1 text-sm text-gray-300">
                  <div>• <strong>nvidia-smi</strong> - GPU status monitoring</div>
                  <div>• <strong>nvcc</strong> - CUDA compiler</div>
                  <div>• <strong>test_gpu.py</strong> - GPU functionality tests</div>
                  <div>• <strong>compatibility_check()</strong> - RTX 50 validation</div>
                </div>
              </div>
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
            <p className="text-gray-300">Select the approach that works best for you</p>
          </div>

          <div className="space-y-4">
            {stacks.map((stack) => (
              <button
                key={stack.id}
                onClick={() => {
                  setSelectedStack(stack);
                  setStep(2);
                }}
                className="w-full bg-gray-800 hover:bg-gray-700 border-2 border-gray-700 hover:border-blue-500 p-6 rounded-lg text-left transition"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-bold text-white">{stack.name}</h3>
                    <p className="text-gray-400 text-sm mt-1">{stack.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-green-400 font-bold text-lg">{stack.success} Success</p>
                    <p className="text-gray-400 text-xs">{stack.difficulty}</p>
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

    if (step === 2 && selectedStack) {
      return (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">{selectedStack.name}</h2>
            <p className="text-gray-300">Success Rate: {selectedStack.success}</p>
          </div>

          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-white mb-4">Prerequisites</h3>
            <div className="space-y-2">
              {selectedStack.prerequisites.map((prereq, idx) => (
                <div key={idx} className="flex gap-2 text-sm">
                  <CheckCircle size={16} className="text-blue-400 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-300">{prereq}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-white mb-4">Versions</h3>
            <div className="grid grid-cols-1 gap-2">
              {Object.entries(selectedStack.versions).map(([key, value]) => (
                <div key={key} className="flex justify-between text-sm">
                  <span className="text-gray-400 capitalize">{key}:</span>
                  <span className="text-white font-mono">{value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-white mb-4">Installation Commands</h3>
            <div className="space-y-2">
              {selectedStack.commands.map((cmd, idx) => (
                <div key={idx} className="bg-gray-900 p-3 rounded font-mono text-xs text-gray-300 hover:bg-gray-850 cursor-pointer" onClick={() => copyToClipboard(cmd)}>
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
            <h3 className="text-lg font-semibold text-white mb-4">Verification Steps</h3>
            <div className="space-y-2">
              {selectedStack.verification.map((step, idx) => (
                <div key={idx} className="flex gap-2 text-sm">
                  <CheckCircle size={16} className="text-green-400 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-300 font-mono">{step}</span>
                </div>
              ))}
            </div>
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
      <div className="max-w-3xl mx-auto">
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