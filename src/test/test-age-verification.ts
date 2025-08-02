import { RangeProof } from '../RangeProof';
import path from 'path';

async function testAgeVerification() {
  console.log('🧪 Testing Age Verification with Range Proofs\n');

  try {
    // Initialize RangeProof with zkConfig directory
    const zkConfigPath = path.join(__dirname, '..', '..', 'zkConfig');
    const rangeProof = new RangeProof(zkConfigPath);

    console.log('📋 Test Cases:');
    console.log('1. Valid age: 25 (>= 18)');
    console.log('2. Valid age: 18 (exactly minimum)');
    console.log('3. Edge case: 17 (should fail)');
    console.log('4. Edge case: 65 (senior verification)\n');

    // Test Case 1: Valid adult age
    console.log('🔍 Test 1: Proving age 25 >= 18');
    try {
      const proof1 = await rangeProof.prove(25, 18, 255, 8);
      console.log('✅ Proof generated successfully');
      console.log(`   Public signals: ${proof1.publicSignals.join(', ')}`);
      
      // Verify the proof
      const isValid1 = await rangeProof.verify(proof1);
      console.log(`   Verification: ${isValid1 ? '✅ VALID' : '❌ INVALID'}\n`);
    } catch (error) {
      console.log(`❌ Test 1 failed: ${error instanceof Error ? error.message : String(error)}\n`);
    }

    // Test Case 2: Minimum age (exactly 18)
    console.log('🔍 Test 2: Proving age 18 >= 18 (minimum)');
    try {
      const proof2 = await rangeProof.prove(18, 18, 255, 8);
      console.log('✅ Proof generated successfully');
      console.log(`   Public signals: ${proof2.publicSignals.join(', ')}`);
      
      const isValid2 = await rangeProof.verify(proof2);
      console.log(`   Verification: ${isValid2 ? '✅ VALID' : '❌ INVALID'}\n`);
    } catch (error) {
      console.log(`❌ Test 2 failed: ${error instanceof Error ? error.message : String(error)}\n`);
    }

    // Test Case 3: Underage (should fail at proof generation)
    console.log('🔍 Test 3: Attempting to prove age 17 >= 18 (should fail)');
    try {
      const proof3 = await rangeProof.prove(17, 18, 255, 8);
      console.log('❌ This should not have succeeded!');
      console.log(`   Proof: ${JSON.stringify(proof3, null, 2)}\n`);
    } catch (error) {
      console.log(`✅ Correctly failed: ${error instanceof Error ? error.message : String(error)}\n`);
    }

    // Test Case 4: Senior age verification (65+)
    console.log('🔍 Test 4: Proving age 67 >= 65 (senior verification)');
    try {
      const proof4 = await rangeProof.prove(67, 65, 255, 8);
      console.log('✅ Proof generated successfully');
      console.log(`   Public signals: ${proof4.publicSignals.join(', ')}`);
      
      const isValid4 = await rangeProof.verify(proof4);
      console.log(`   Verification: ${isValid4 ? '✅ VALID' : '❌ INVALID'}\n`);
    } catch (error) {
      console.log(`❌ Test 4 failed: ${error instanceof Error ? error.message : String(error)}\n`);
    }

    // Test Case 5: Generic range proof for voting age in different countries
    console.log('🔍 Test 5: Voting age verification (16+ in some countries)');
    try {
      const proof5 = await rangeProof.prove(17, 16, 255, 8);
      console.log('✅ Proof generated successfully');
      console.log(`   Public signals: ${proof5.publicSignals.join(', ')}`);
      
      const isValid5 = await rangeProof.verify(proof5);
      console.log(`   Verification: ${isValid5 ? '✅ VALID' : '❌ INVALID'}\n`);
    } catch (error) {
      console.log(`❌ Test 5 failed: ${error instanceof Error ? error.message : String(error)}\n`);
    }

    console.log('🎉 Age verification tests completed!');

  } catch (error) {
    console.error('💥 Test suite failed:', error instanceof Error ? error.message : String(error));
    if (error instanceof Error) console.error('Stack trace:', error.stack);
    process.exit(1);
  }
}

// Run tests
testAgeVerification().catch(console.error);

export { testAgeVerification };