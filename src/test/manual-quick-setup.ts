import { PowerOfTau } from '../PowerOfTau';
import path from 'path';
import fs from 'fs';

async function quickSetup() {
  console.log('🚀 Range Proof - Quick Setup & Testing\n');

  try {
    // Setup PowerOfTau ceremony
    console.log('⚡ Setting up Powers of Tau ceremony...');
    const powerOfTau = new PowerOfTau(15);
    
    // Check if ceremony already exists
    const ceremonyDir = path.join(__dirname, '..', '..', 'zkConfig', 'ceremony', 'pot');
    const potFile = path.join(ceremonyDir, 'pot15_final.ptau');
    
    if (fs.existsSync(potFile)) {
      console.log('✅ Powers of Tau ceremony file already exists');
      console.log(`   Location: ${potFile}`);
      const stats = fs.statSync(potFile);
      console.log(`   Size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
    } else {
      console.log('🔄 Powers of Tau file not found. Setting up ceremony...');
      console.log('⚠️  This may take several minutes for power 15...\n');
      
      // For quick testing, you might want to use a smaller power
      // or download a pre-computed ceremony file
      console.log('💡 Quick Setup Options:');
      console.log('1. Download ceremony file from: https://hermez.s3-eu-west-1.amazonaws.com/powersOfTau28_hez_final_15.ptau');
      console.log('2. Or run: wget https://hermez.s3-eu-west-1.amazonaws.com/powersOfTau28_hez_final_15.ptau');
      console.log('3. Then move it to: ' + potFile);
      console.log('\nFor now, skipping ceremony generation...\n');
    }

    // Test basic range proof functionality (without full ceremony)
    console.log('🧪 Testing basic Range Proof functionality...\n');

    // Check if circuits are compiled
    const wasmDir = path.join(__dirname, '..', '..', 'zkConfig', 'circuits', 'wasm');
    const zkeyDir = path.join(__dirname, '..', '..', 'zkConfig', 'circuits', 'zkey');
    
    console.log('📁 Checking circuit files:');
    const bitSizes = [8, 16, 32, 64];
    
    for (const bitSize of bitSizes) {
      const wasmFile = path.join(wasmDir, `RangeProof_${bitSize}.wasm`);
      const zkeyFile = path.join(zkeyDir, `RangeProof_${bitSize}_final.zkey`);
      
      const wasmExists = fs.existsSync(wasmFile);
      const zkeyExists = fs.existsSync(zkeyFile);
      
      console.log(`   ${bitSize}-bit: WASM ${wasmExists ? '✅' : '❌'} | zkey ${zkeyExists ? '✅' : '❌'}`);
      
      if (wasmExists) {
        const wasmStats = fs.statSync(wasmFile);
        console.log(`           WASM size: ${(wasmStats.size / 1024).toFixed(1)} KB`);
      }
      
      if (zkeyExists) {
        const zkeyStats = fs.statSync(zkeyFile);
        console.log(`           zkey size: ${(zkeyStats.size / 1024 / 1024).toFixed(1)} MB`);
      }
    }

    console.log('\n📋 Next Steps:');
    console.log('1. If circuits are missing, run: bun run compile:circuits');
    console.log('2. Run age verification tests: bun run test:age');
    console.log('3. Run comprehensive tests: bun run test');
    console.log('4. Build the package: bun run build');

    console.log('\n📚 Example Usage:');
    console.log(`
import { RangeProof } from '@zkthings/range-proof-evm';

// Initialize the range proof instance
const rangeProof = new RangeProof('./zkConfig');

// Age verification (auto-detects 8-bit circuit)
const ageProof = await rangeProof.prove(25, 18, 255);

// Credit score verification (auto-detects 16-bit circuit)
const creditProof = await rangeProof.prove(720, 650, 850);

// Income verification (auto-detects 32-bit circuit)
const incomeProof = await rangeProof.prove(85000, 50000, 500000);

// Generic range proof (auto-detects optimal circuit)
const genericProof = await rangeProof.prove(75, 0, 100);
`);

    console.log('\n✨ Quick setup completed!');

  } catch (error) {
    console.error('💥 Setup failed:', error instanceof Error ? error.message : String(error));
    if (error instanceof Error) console.error('Stack trace:', error.stack);
    process.exit(1);
  }
}

// Run setup
quickSetup().catch(console.error);

export { quickSetup };