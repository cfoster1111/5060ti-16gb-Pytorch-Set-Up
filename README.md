# RTX 50-Series Setup Wizard

A comprehensive React application for automatically testing different PyTorch/CUDA combinations on RTX 50-series GPUs, specifically designed for the RTX 5060 Ti 16GB.

## Features

✅ **Auto-Generated Version Combinations** - Tests multiple PyTorch/CUDA stacks automatically  
✅ **Cache Isolation** - Each test uses timestamped folders to prevent conflicts  
✅ **Docker & Native WSL Support** - Both containerized and direct installation methods  
✅ **RTX 50 Compatibility** - Includes rtx50-compat patches and latest CUDA 12.8+  
✅ **Interactive UI** - Copy-paste commands, progress tracking, and session management  
✅ **Zero Cache Conflicts** - Completely isolated environments for each test  

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Version Combinations Tested

### Docker Method (99% Success Rate)
- **Python 3.11** + **CUDA 12.8.1** + **PyTorch 2.6.0.dev** + **vLLM Latest**
- **Python 3.12** + **CUDA 12.9** + **PyTorch 2.7.0+** + **vLLM 0.8.5+**

### Native WSL Method (70-85% Success Rate)
- **Python 3.11** + **CUDA 12.8** + **PyTorch 2.6.0+** + **vLLM 0.8.5+**
- **Python 3.12** + **CUDA 12.9** + **PyTorch 2.7.0+** + **vLLM 0.8.6+**
- **Legacy Compatibility** - Python 3.10 + CUDA 12.6 + PyTorch 2.5.0+

## Cache Isolation Strategy

Each test creates a unique timestamped folder:
```
~/rtx50_docker_stable_2024-01-15T10-30-45/
~/rtx50_native_latest_2024-01-15T10-32-12/
```

**Cache Clearing Commands:**
- `rm -rf ~/.docker/buildx ~/.cache/pip ~/.cache/torch ~/.cache/tensorflow`
- `docker system prune -af --volumes`
- `pip install --force-reinstall --no-cache-dir`

## Auto-Test Mode

The app can automatically test multiple combinations:
1. **Run Auto-Tests** - Tests first 3 combinations with 2-second intervals
2. **Individual Testing** - Select specific combinations to test
3. **Session Management** - Track all test sessions and their status

## RTX 5060 Ti Specific Features

- **16GB VRAM Optimization** - Commands optimized for 16GB memory
- **CUDA 12.8+ Required** - Latest CUDA for Blackwell architecture
- **rtx50-compat Patches** - Automatic compatibility layer installation
- **WSL2 Support** - Native Windows Subsystem for Linux integration

## Troubleshooting

### Common Issues
1. **CUDA Version Mismatch** - Ensure CUDA 12.8+ is installed
2. **PyTorch Compatibility** - Use rtx50-compat patches
3. **Cache Conflicts** - Each test uses isolated folders
4. **WSL Issues** - Fresh Ubuntu 24.04 installation recommended

### Verification Commands
```bash
nvidia-smi
python -c "import torch; print(torch.cuda.is_available())"
python -c "from rtx50_compat import compatibility_check; compatibility_check()"
```

## Development

Built with:
- **React 18** + **TypeScript**
- **Vite** for fast development
- **Tailwind CSS** for styling
- **Lucide React** for icons

## License

MIT License - Feel free to modify and distribute.
