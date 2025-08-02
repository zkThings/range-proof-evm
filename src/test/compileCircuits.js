// Range Proof Circuit Compilation Script
// Compiles circuits for different bit sizes (8, 16, 32, 64)

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const circomPath = "circom"; // Adjust if necessary
const snarkjsPath = "snarkjs"; // Adjust if necessary
const potFile = path.join(__dirname, "..", "..", "zkConfig", "ceremony", "pot", "pot15_final.ptau");
const circuitTemplatePath = path.join(__dirname, "..", "..", "zk", "RangeProof.circom");
const outputBaseDir = path.join(__dirname, "..", "..", "zkConfig", "circuits");

// Ensure output directories exist
const wasmDir = path.join(outputBaseDir, "wasm");
const zkeyDir = path.join(outputBaseDir, "zkey");
const verificationDir = path.join(outputBaseDir, "verification");

[wasmDir, zkeyDir, verificationDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Bit sizes to compile circuits for
const BIT_SIZES = [8, 16, 32, 64];

BIT_SIZES.forEach((bitSize) => {
  try {
    const circuitName = `RangeProof_${bitSize}`;
    const tempDir = path.join(__dirname, "temp");
    
    // Create temp directory
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    
    const circuitFile = path.join(tempDir, `${circuitName}.circom`);
    const r1csFile = path.join(tempDir, `${circuitName}.r1cs`);
    const wasmFile = path.join(wasmDir, `${circuitName}.wasm`);
    const zkeyFile = path.join(zkeyDir, `${circuitName}_final.zkey`);
    const vkeyFile = path.join(verificationDir, `${circuitName}_verification_key.json`);

    // Generate the circuit file with the specified bit size
    console.log(`\n=== Compiling Range Proof Circuit for ${bitSize}-bit values ===`);
    
    const circuitCode = fs
      .readFileSync(circuitTemplatePath, "utf8")
      .replace(/BIT_SIZE/g, bitSize.toString());
    fs.writeFileSync(circuitFile, circuitCode);

    // Compile the circuit
    console.log(`Compiling circuit for ${bitSize} bits...`);
    const includePath = path.join(__dirname, "..", "..", "zk");
    execSync(
      `${circomPath} ${circuitFile} --r1cs --wasm -o ${tempDir} -l ${includePath}`,
      { stdio: 'inherit' }
    );

    // Move WASM file to correct location
    const generatedWasmDir = path.join(tempDir, `${circuitName}_js`);
    const generatedWasmFile = path.join(generatedWasmDir, `${circuitName}.wasm`);
    if (fs.existsSync(generatedWasmFile)) {
      fs.copyFileSync(generatedWasmFile, wasmFile);
      console.log(`✅ WASM file created: ${wasmFile}`);
    }

    // Check if powers of tau file exists
    if (!fs.existsSync(potFile)) {
      console.log(`⚠️  Powers of Tau file not found at ${potFile}`);
      console.log(`Please run the PowerOfTau ceremony first or download a suitable .ptau file`);
      console.log(`Skipping trusted setup for ${bitSize}-bit circuit...\n`);
      
      // Clean up temp files and return early (skip this iteration)
      try {
        fs.rmSync(tempDir, { recursive: true, force: true });
      } catch (cleanupError) {
        console.log(`Warning: Could not clean up temp directory: ${cleanupError.message}`);
      }
      return; // Skip this iteration in forEach
    }

    // Perform trusted setup
    console.log(`Performing trusted setup for ${bitSize} bits...`);
    execSync(
      `${snarkjsPath} groth16 setup ${r1csFile} ${potFile} ${zkeyFile}`,
      { stdio: 'inherit' }
    );

    // Export verification key
    console.log(`Exporting verification key for ${bitSize} bits...`);
    execSync(
      `${snarkjsPath} zkey export verificationkey ${zkeyFile} ${vkeyFile}`,
      { stdio: 'inherit' }
    );

    // Clean up temp files
    try {
      fs.rmSync(tempDir, { recursive: true, force: true });
    } catch (cleanupError) {
      console.log(`Warning: Could not clean up temp directory: ${cleanupError.message}`);
    }

    console.log(`✅ Range proof circuit for ${bitSize} bits compiled successfully!`);
    console.log(`   WASM: ${wasmFile}`);
    console.log(`   zkey: ${zkeyFile}`);
    console.log(`   verification key: ${vkeyFile}\n`);

  } catch (error) {
    console.error(`❌ Error processing ${bitSize}-bit circuit: ${error.message}`);
    console.error(`Stack trace: ${error.stack}\n`);
    // Continue with other bit sizes instead of exiting
  }
});

console.log('\n🎉 Circuit compilation completed!');
console.log('\nNext steps:');
console.log('1. Run tests: bun run test');
console.log('2. Test age verification: bun run test:age');
console.log('3. Build package: bun run build');