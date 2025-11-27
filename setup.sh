#!/bin/bash

echo "🌱 AGFoods Supply Chain - Setup Script"
echo "======================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v16 or higher."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"
echo ""

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed."
    exit 1
fi

echo "✅ npm version: $(npm --version)"
echo ""



# Install smart contract dependencies
echo "📦 Installing smart contract dependencies..."
cd smart-contracts
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install smart contract dependencies"
    cd ..
    exit 1
fi

cd ..
echo "✅ Smart contract dependencies installed"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from .env.example..."
    cp .env.example .env
    echo "✅ .env file created"
    echo ""
    echo "⚠️  IMPORTANT: Please edit .env file with your configuration:"
    echo "   - SEPOLIA_RPC_URL (get from Infura or Alchemy)"
    echo "   - DEPLOYER_PRIVATE_KEY (export from MetaMask)"
    echo "   - ETHERSCAN_API_KEY (optional, for verification)"
    echo ""
else
    echo "✅ .env file already exists"
    echo ""
fi

echo "🎉 Setup complete!"
echo ""
echo "📋 Next steps:"
echo "   1. Edit .env file with your configuration"
echo "   2. Get Sepolia testnet ETH from: https://sepoliafaucet.com/"
echo "   3. Compile contracts: npm run evm:compile"
echo "   4. Deploy to Sepolia: npm run evm:deploy:sepolia"
echo ""
echo ""
echo "📖 For detailed instructions, see DEPLOYMENT_GUIDE.md"
echo ""
