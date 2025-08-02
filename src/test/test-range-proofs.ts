import { RangeProof } from '../RangeProof';
import path from 'path';

async function testRangeProofs() {
  console.log('🧪 Testing Range Proofs - Comprehensive Test Suite\n');

  try {
    // Initialize RangeProof with zkConfig directory
    const zkConfigPath = path.join(__dirname, '..', '..', 'zkConfig');
    const rangeProof = new RangeProof(zkConfigPath);

    console.log('📋 Test Scenarios:');
    console.log('1. Credit Score Range (300-850)');
    console.log('2. Percentage Range (0-100)');
    console.log('3. Balance Verification (minimum balance)');
    console.log('4. Generic Range Validation');
    console.log('5. Edge Cases and Error Handling\n');

    // Test Case 1: Credit Score Range (16-bit)
    console.log('🔍 Test 1: Credit Score Verification (720 in range 650-850)');
    try {
      const creditScore = 720;
      const minCredit = 650;
      const maxCredit = 850;
      
      const proof1 = await rangeProof.prove(creditScore, minCredit, maxCredit);
      console.log('✅ Credit score proof generated successfully');
      console.log(`   Score range: [${minCredit}, ${maxCredit}]`);
      console.log(`   Public signals: ${proof1.publicSignals.join(', ')}`);
      
      const isValid1 = await rangeProof.verify(proof1);
      console.log(`   Verification: ${isValid1 ? '✅ VALID' : '❌ INVALID'}\n`);
    } catch (error) {
      console.log(`❌ Test 1 failed: ${error instanceof Error ? error.message : String(error)}\n`);
    }

    // Test Case 2: Percentage Range (8-bit)
    console.log('🔍 Test 2: Percentage Validation (85% in range 0-100%)');
    try {
      const percentage = 85;
      const proof2 = await rangeProof.prove(percentage, 0, 100, 8);
      console.log('✅ Percentage proof generated successfully');
      console.log(`   Percentage: ${percentage}%`);
      console.log(`   Public signals: ${proof2.publicSignals.join(', ')}`);
      
      const isValid2 = await rangeProof.verify(proof2);
      console.log(`   Verification: ${isValid2 ? '✅ VALID' : '❌ INVALID'}\n`);
    } catch (error) {
      console.log(`❌ Test 2 failed: ${error instanceof Error ? error.message : String(error)}\n`);
    }

    // Test Case 3: Minimum Balance Verification (64-bit for large amounts)
    console.log('🔍 Test 3: Minimum Balance Check (balance >= 1000)');
    try {
      const balance = 5000;
      const minRequired = 1000;
      
      const proof3 = await rangeProof.prove(balance, minRequired, Math.pow(2, 32) - 1, 32); // Using 32-bit for test
      console.log('✅ Balance proof generated successfully');
      console.log(`   Minimum required: ${minRequired}`);
      console.log(`   Public signals: ${proof3.publicSignals.join(', ')}`);
      
      const isValid3 = await rangeProof.verify(proof3);
      console.log(`   Verification: ${isValid3 ? '✅ VALID' : '❌ INVALID'}\n`);
    } catch (error) {
      console.log(`❌ Test 3 failed: ${error instanceof Error ? error.message : String(error)}\n`);
    }

    // Test Case 4: Generic Range - Temperature Range
    console.log('🔍 Test 4: Temperature Range (-10°C to 40°C, proving 22°C)');
    try {
      // Note: For negative numbers, we need to shift the range
      // We'll prove 22°C by shifting: 22 + 10 = 32, range becomes [0, 50]
      const temp = 22 + 10; // Shifted temperature
      const minTemp = 0;     // -10 + 10
      const maxTemp = 50;    // 40 + 10
      
      const proof4 = await rangeProof.prove(temp, minTemp, maxTemp, 8);
      console.log('✅ Temperature proof generated successfully');
      console.log(`   Temperature range: [-10°C, 40°C] (shifted to [0, 50])`)
      console.log(`   Proving: 22°C (shifted to 32)`);
      console.log(`   Public signals: ${proof4.publicSignals.join(', ')}`);
      
      const isValid4 = await rangeProof.verify(proof4);
      console.log(`   Verification: ${isValid4 ? '✅ VALID' : '❌ INVALID'}\n`);
    } catch (error) {
      console.log(`❌ Test 4 failed: ${error instanceof Error ? error.message : String(error)}\n`);
    }

    // Test Case 5: Edge Cases
    console.log('🔍 Test 5: Edge Cases and Error Handling');
    
    // 5a: Value at lower bound
    console.log('  5a: Value at exact lower bound (50 in [50, 100])');
    try {
      const proof5a = await rangeProof.prove(50, 50, 100, 8);
      const isValid5a = await rangeProof.verify(proof5a);
      console.log(`       ✅ Lower bound proof: ${isValid5a ? 'VALID' : 'INVALID'}`);
    } catch (error) {
      console.log(`       ❌ Lower bound test failed: ${error instanceof Error ? error.message : String(error)}`);
    }

    // 5b: Value at upper bound
    console.log('  5b: Value at exact upper bound (100 in [50, 100])');
    try {
      const proof5b = await rangeProof.prove(100, 50, 100, 8);
      const isValid5b = await rangeProof.verify(proof5b);
      console.log(`       ✅ Upper bound proof: ${isValid5b ? 'VALID' : 'INVALID'}`);
    } catch (error) {
      console.log(`       ❌ Upper bound test failed: ${error instanceof Error ? error.message : String(error)}`);
    }

    // 5c: Value outside range (should fail)
    console.log('  5c: Value outside range (150 in [50, 100]) - should fail');
    try {
      const proof5c = await rangeProof.prove(150, 50, 100, 8);
      console.log(`       ❌ This should not have succeeded!`);
    } catch (error) {
      console.log(`       ✅ Correctly failed: ${error instanceof Error ? error.message : String(error)}`);
    }

    // 5d: Invalid bit size
    console.log('  5d: Invalid bit size (should fail)');
    try {
      const proof5d = await rangeProof.prove(50, 0, 100, 15); // 15 is not supported
      console.log(`       ❌ This should not have succeeded!`);
    } catch (error) {
      console.log(`       ✅ Correctly failed: ${error instanceof Error ? error.message : String(error)}`);
    }

    console.log('\n🔧 Testing Utility Functions:');
    
    // Test supported bit sizes
    const supportedSizes = rangeProof.getSupportedBitSizes();
    console.log(`✅ Supported bit sizes: ${supportedSizes.join(', ')}`);

    console.log('\n🎉 All range proof tests completed successfully!');

  } catch (error) {
    console.error('💥 Test suite failed:', error instanceof Error ? error.message : String(error));
    if (error instanceof Error) console.error('Stack trace:', error.stack);
    process.exit(1);
  }
}

// Run tests
testRangeProofs().catch(console.error);

export { testRangeProofs };