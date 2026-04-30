/**
 * Age Verification Example
 * 
 * Demonstrates how to prove someone is 18+ without revealing their exact age
 * Use case: Online platforms, age-restricted services, compliance checks
 */

const { RangeProof } = require('../dist/index.js');

async function main() {
    console.log('🎂 Age Verification Example\n');
    
    // Initialize range proof
    const rangeProof = new RangeProof();
    
    // Alice's actual age (private - never revealed!)
    const actualAge = 25;
    
    // Platform requirement: Must be 18 or older
    const minAge = 18;
    const maxAge = 255; // Reasonable max age
    
    console.log('📋 Scenario:');
    console.log(`   Platform requires: Age >= ${minAge}`);
    console.log(`   Alice's actual age: ${actualAge} (kept private!)\n`);
    
    // Step 1: Alice generates proof
    console.log('⚙️  Step 1: Alice generates zero-knowledge proof...');
    const proof = await rangeProof.prove(actualAge, minAge, maxAge);
    console.log('   ✅ Proof generated!\n');
    
    // Step 2: Platform verifies proof
    console.log('🔍 Step 2: Platform verifies the proof...');
    const isValid = await rangeProof.verify(proof);
    
    if (isValid) {
        console.log('   ✅ Proof valid! Access granted.');
        console.log('   ℹ️  Platform knows: Alice is 18+');
        console.log('   🔒 Platform does NOT know: Alice is exactly 25\n');
    } else {
        console.log('   ❌ Proof invalid! Access denied.\n');
    }
    
    // Step 3: Show what happens with underage user
    console.log('🚫 What happens with underage user?\n');
    const underageAge = 16;
    console.log(`   Bob's actual age: ${underageAge}`);
    console.log('   ⚙️  Attempting to generate proof...');
    
    try {
        await rangeProof.prove(underageAge, minAge, maxAge);
        console.log('   ❌ This should not happen!');
    } catch (error) {
        console.log('   ✅ Cannot generate valid proof - age requirement not met!');
        console.log('   ℹ️  Zero-knowledge proofs cannot lie!\n');
    }
    
    console.log('✨ Example complete!\n');
    console.log('Key takeaways:');
    console.log('  • Alice proved she\'s 18+ without revealing exact age');
    console.log('  • Platform got yes/no answer with mathematical certainty');
    console.log('  • Underage users cannot fake valid proofs');
    console.log('  • Privacy preserved, compliance maintained! 🎉');
}

main().catch(console.error);
