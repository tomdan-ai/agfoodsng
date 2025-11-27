/**
 * Compile the solidity contract and export the bytecode to
 * src/components/hedera/bytecode.js and ABI to src/components/hedera/<name>.abi.json
 *
 * Usage:
 *   node scripts/compile-and-export-bytecode.js [relative-path-to-solidity-file] [contractName]
 *
 * Example:
 *   node scripts/compile-and-export-bytecode.js smart-contracts/contracts/AGFoodsCore.sol AGFoodsCore
 */

const fs = require('fs');
const path = require('path');
const solc = require('solc');

async function compileContract(solFilePath, contractName) {
  const absolutePath = path.resolve(solFilePath);
  if (!fs.existsSync(absolutePath)) {
    throw new Error(`Solidity file not found: ${absolutePath}`);
  }

  const source = fs.readFileSync(absolutePath, 'utf8');

  const input = {
    language: 'Solidity',
    sources: {
      [path.basename(absolutePath)]: {
        content: source,
      },
    },
    settings: {
      outputSelection: {
        '*': {
          '*': ['abi', 'evm.bytecode', 'evm.deployedBytecode'],
        },
      },
    },
  };

  const output = JSON.parse(solc.compile(JSON.stringify(input)));
  if (output.errors) {
    const errors = output.errors.filter((e) => e.severity === 'error');
    if (errors.length) {
      console.error('Compilation errors:');
      errors.forEach((e) => console.error(e.formattedMessage));
      throw new Error('Compilation failed with errors');
    }
    // print warnings
    output.errors.forEach((e) => console.warn(e.formattedMessage));
  }

  const contract = output.contracts[path.basename(absolutePath)][contractName];
  if (!contract) {
    throw new Error(`Contract ${contractName} not found in ${absolutePath}`);
  }

  const bytecode = contract.evm.bytecode.object;
  const abi = contract.abi;

  const destDir = path.resolve(__dirname, '../src/components/hedera');
  if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });

  // write bytecode.js (overwrite existing)
  const bytecodeJs = `const bytecode = "${bytecode}";\nexport default bytecode;\n`;
  fs.writeFileSync(path.join(destDir, 'bytecode.js'), bytecodeJs, 'utf8');

  // write ABI json
  fs.writeFileSync(path.join(destDir, `${contractName}.abi.json`), JSON.stringify(abi, null, 2), 'utf8');

  console.log(`Compiled ${contractName} and wrote bytecode.js and ${contractName}.abi.json to ${destDir}`);
  return { bytecode, abi };
}

async function main() {
  const solPath = process.argv[2] || 'smart-contracts/contracts/AGFoodsCore.sol';
  const contractName = process.argv[3] || 'AGFoodsCore';

  try {
    await compileContract(solPath, contractName);
    console.log('Compilation complete');
  } catch (err) {
    console.error('Compilation failed:', err.message);
    process.exit(1);
  }
}

main();
