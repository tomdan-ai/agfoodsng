/**
 * Deploy a smart contract to Hedera testnet using the operator credentials in the environment.
 *
 * Usage:
 *   HEDERA_OPERATOR_ID=0.0.xxx HEDERA_OPERATOR_KEY=<privatekey> node scripts/deploy-to-hedera.js [--bytecode path] [--name <ContractName>] [--arg string args...]
 */

const fs = require('fs');
const path = require('path');
const { Client, PrivateKey, AccountId, FileCreateTransaction, ContractCreateTransaction, ContractFunctionParameters } = require('@hashgraph/sdk');

async function deploy(bytecodeHex, constructorArgs) {
  const operatorIdString = process.env.HEDERA_OPERATOR_ID || process.env.REACT_APP_HEDERA_ACCOUNT_ID;
  const operatorKeyString = process.env.HEDERA_OPERATOR_KEY || process.env.REACT_APP_HEDERA_PRIVATE_KEY;
  if (!operatorIdString || !operatorKeyString) {
    throw new Error('HEDERA_OPERATOR_ID and HEDERA_OPERATOR_KEY must be set in the environment');
  }

  const client = Client.forTestnet();
  const operatorId = AccountId.fromString(operatorIdString);
  const operatorKey = PrivateKey.fromString(operatorKeyString);
  client.setOperator(operatorId, operatorKey);

  // Create file with bytecode
  const buff = Buffer.from(bytecodeHex, 'hex');
  const fileCreateTx = new FileCreateTransaction().setContents(buff);
  const fileSubmit = await fileCreateTx.execute(client);
  const fileRx = await fileSubmit.getReceipt(client);
  const bytecodeFileId = fileRx.fileId.toString();
  console.log('- Created bytestore file: ', bytecodeFileId);

  // Create contract transaction
  const contractCreateTx = new ContractCreateTransaction().setBytecodeFileId(bytecodeFileId).setGas(300000);
  if (constructorArgs && constructorArgs.length) {
    // Expecting args as an array: type prefixed or assume common types
    const params = new ContractFunctionParameters();
    for (const arg of constructorArgs) {
      // naive typing: if it's numeric, treat as int
      if (!isNaN(arg)) params.addInt64(parseInt(arg, 10));
      else params.addString(arg);
    }
    contractCreateTx.setConstructorParameters(params);
  }

  const contractCreateSubmit = await contractCreateTx.execute(client);
  const contractCreateRx = await contractCreateSubmit.getReceipt(client);
  const contractId = contractCreateRx.contractId.toString();
  console.log('- Deployed contract id:', contractId);

  // Persist to deployed.json for convenience
  const out = { contractId, transactionId: contractCreateSubmit.transactionId.toString(), bytecodeFileId };
  fs.writeFileSync(path.resolve(__dirname, '../deployed.json'), JSON.stringify(out, null, 2));
  console.log('- Wrote deployed.json with contract details');
  return out;
}

async function main() {
  const argv = process.argv.slice(2);
  let bytecodePath = null;
  let contractName = 'AGFoodsCore';
  let args = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--bytecode') {
      bytecodePath = argv[++i];
    } else if (a === '--name') {
      contractName = argv[++i];
    } else if (a === '--arg') {
      args.push(argv[++i]);
    }
  }

  const defaultBytecodeFile = path.resolve(__dirname, '../src/components/hedera/bytecode.js');
  const src = bytecodePath || defaultBytecodeFile;
  if (!fs.existsSync(src)) {
    console.error('Bytecode file not found:', src);
    process.exit(1);
  }

  // read the file and extract the hex string
  const raw = fs.readFileSync(src, 'utf8');
  // the file has `const bytecode = "<hex>";` - extract with regex
  const m = raw.match(/const\s+bytecode\s*=\s*"([0-9a-fA-F]*)"/);
  if (!m) {
    console.error('Failed to extract bytecode hex from', src);
    process.exit(1);
  }
  const bytecodeHex = m[1];

  try {
    const result = await deploy(bytecodeHex, args);
    console.log('Deploy result:', result);
    console.log('Hashscan: https://hashscan.io/testnet/transaction/' + result.transactionId);
  } catch (err) {
    console.error('Deploy failed:', err.message || err);
    process.exit(1);
  }
}

main();
