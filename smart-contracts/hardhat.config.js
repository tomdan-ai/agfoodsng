require('dotenv').config({ path: '../.env' });
require('@nomicfoundation/hardhat-ethers');
require('@nomicfoundation/hardhat-verify');

module.exports = {
  solidity: {
    version: '0.8.19',
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  defaultNetwork: 'hardhat',
  networks: {
    hardhat: {},
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL || process.env.ALCHEMY_SEPOLIA_RPC || `https://sepolia.infura.io/v3/${process.env.INFURA_PROJECT_ID}`,
      accounts: process.env.DEPLOYER_PRIVATE_KEY ? [`0x${process.env.DEPLOYER_PRIVATE_KEY.replace('0x', '')}`] : []
    }
  }
  ,
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY || ''
  }
};
