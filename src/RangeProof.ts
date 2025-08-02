import { groth16, zKey } from 'snarkjs';
import path from 'path';
import fs from 'fs';

interface RangeConfig {
  baseDir?: string;
  circuits?: {
    wasmDir?: string;
    zkeyDir?: string;
    verificationDir?: string;
  };
  templatesDir?: string;
  bitSize?: number;
}

interface ProofOutput {
  proof: any;
  publicSignals: string[];
  minValue: string;
  maxValue?: string;
  bitSize: number;
}

export class RangeProof {
  private readonly SUPPORTED_BIT_SIZES: number[];
  private readonly CONFIG_DIRS: {
    wasm: string;
    zkey: string;
    verification: string;
    templates: string;
  };

  constructor(config?: RangeConfig | string) {
    // If config is a string, treat it as a path to zkConfig directory
    if (typeof config === 'string') {
      const zkConfigPath = path.resolve(process.cwd(), config);
      const circuitsDir = path.join(zkConfigPath, 'circuits');
      
      this.SUPPORTED_BIT_SIZES = [8, 16, 32, 64];
      this.CONFIG_DIRS = {
        wasm: path.join(circuitsDir, 'wasm'),
        zkey: path.join(circuitsDir, 'zkey'),
        verification: path.join(circuitsDir, 'verification'),
        templates: path.join(zkConfigPath, 'templates')
      };
    } else {
      // Original config object behavior - find zkConfig relative to package root
      // When built, this will be in dist/, so go up to find zkConfig
      const projectRoot = path.resolve(__dirname, '..');
      const baseDir = config?.baseDir ?? path.join(projectRoot, 'zkConfig');
      const circuitsDir = path.join(baseDir, 'circuits');
      
      this.SUPPORTED_BIT_SIZES = [8, 16, 32, 64];
      this.CONFIG_DIRS = {
        wasm: config?.circuits?.wasmDir ?? path.join(circuitsDir, 'wasm'),
        zkey: config?.circuits?.zkeyDir ?? path.join(circuitsDir, 'zkey'),
        verification: config?.circuits?.verificationDir ?? path.join(circuitsDir, 'verification'),
        templates: config?.templatesDir ?? path.join(baseDir, 'templates')
      };
    }
  }

  private getCircuitPaths(bitSize: number): { wasm: string; zkey: string } {
    if (!this.SUPPORTED_BIT_SIZES.includes(bitSize)) {
      throw new Error(`Unsupported bit size: ${bitSize}. Supported sizes: ${this.SUPPORTED_BIT_SIZES.join(', ')}`);
    }

    const circuitName = `RangeProof_${bitSize}`;
    return {
      wasm: path.join(this.CONFIG_DIRS.wasm, `${circuitName}.wasm`),
      zkey: path.join(this.CONFIG_DIRS.zkey, `${circuitName}_final.zkey`)
    };
  }

  private validatePaths(wasm: string, zkey: string): void {
    if (wasm && !fs.existsSync(wasm)) {
      throw new Error(`WASM file not found: ${wasm}`);
    }
    if (!fs.existsSync(zkey)) {
      throw new Error(`zkey file not found: ${zkey}`);
    }
  }

  /**
   * Automatically detect optimal bit size based on the maximum value needed
   * @param value - The actual value 
   * @param minValue - Minimum value in range
   * @param maxValue - Maximum value in range
   * @returns Optimal bit size (8, 16, 32, or 64)
   */
  private detectOptimalBitSize(value: number, minValue: number, maxValue: number): number {
    // Find the largest value we need to handle
    const maxNeeded = Math.max(Math.abs(value), Math.abs(minValue), Math.abs(maxValue));
    
    if (maxNeeded <= 255) return 8;           // 8-bit: 0-255
    if (maxNeeded <= 65535) return 16;        // 16-bit: 0-65,535  
    if (maxNeeded <= 4294967295) return 32;   // 32-bit: 0-4.3 billion
    return 64;                                // 64-bit: 0-18 quintillion
  }

  /**
   * Prove that a value is within a specified range [minValue, maxValue]
   * @param value - The private value to prove (must be within range)
   * @param minValue - Minimum allowed value (public)
   * @param maxValue - Maximum allowed value (public)
   * @param bitSize - Optional: Circuit bit size (auto-detected if not provided)
   * @returns Promise<ProofOutput> - The generated proof and public signals
   */
  async prove(
    value: number,
    minValue: number,
    maxValue: number,
    bitSize?: number
  ): Promise<ProofOutput> {
    if (value < minValue || value > maxValue) {
      throw new Error(`Value ${value} is not within range [${minValue}, ${maxValue}]`);
    }

    // Auto-detect bit size if not provided
    const actualBitSize = bitSize ?? this.detectOptimalBitSize(value, minValue, maxValue);
    
    const { wasm, zkey } = this.getCircuitPaths(actualBitSize);
    this.validatePaths(wasm, zkey);

    const input = {
      value: value.toString(),
      minValue: minValue.toString(),
      maxValue: maxValue.toString()
    };

    const { proof, publicSignals } = await groth16.fullProve(input, wasm, zkey);

    return {
      proof,
      publicSignals,
      minValue: minValue.toString(),
      maxValue: maxValue.toString(),
      bitSize: actualBitSize
    };
  }


  /**
   * Verify a range proof (auto-detects bit size from ProofOutput)
   * @param proofOutput - Complete proof output from any prove method
   * @returns Promise<boolean> - True if proof is valid
   */
  async verify(proofOutput: ProofOutput): Promise<boolean>;
  
  /**
   * Verify a range proof (manual bit size - legacy method)
   * @param proof - The proof object from proveRange
   * @param publicSignals - Public signals from the proof
   * @param bitSize - Circuit bit size used for the original proof (must match)
   * @returns Promise<boolean> - True if proof is valid
   */
  async verify(
    proof: any,
    publicSignals: string[],
    bitSize: number
  ): Promise<boolean>;

  async verify(
    proofOrProofOutput: any | ProofOutput,
    publicSignals?: string[],
    bitSize?: number
  ): Promise<boolean> {
    // Auto-detect if first parameter is ProofOutput
    if (typeof proofOrProofOutput === 'object' && 
        'proof' in proofOrProofOutput && 
        'publicSignals' in proofOrProofOutput && 
        'bitSize' in proofOrProofOutput) {
      // New API: verify(proofOutput)
      const proofOutput = proofOrProofOutput as ProofOutput;
      return this._verifyInternal(proofOutput.proof, proofOutput.publicSignals, proofOutput.bitSize);
    } else {
      // Legacy API: verify(proof, publicSignals, bitSize)
      if (!publicSignals || bitSize === undefined) {
        throw new Error('Legacy verify API requires proof, publicSignals, and bitSize parameters');
      }
      return this._verifyInternal(proofOrProofOutput, publicSignals, bitSize);
    }
  }

  private async _verifyInternal(
    proof: any,
    publicSignals: string[],
    bitSize: number
  ): Promise<boolean> {
    const verificationKeyPath = path.join(
      this.CONFIG_DIRS.verification,
      `RangeProof_${bitSize}_verification_key.json`
    );

    if (!fs.existsSync(verificationKeyPath)) {
      throw new Error(`Verification key not found: ${verificationKeyPath}`);
    }

    const vKey = JSON.parse(fs.readFileSync(verificationKeyPath, 'utf8'));
    return await groth16.verify(vKey, publicSignals, proof);
  }

  /**
   * Export Solidity verifier contract (auto-detects bit size from proof)
   * @param proofOutput - Complete proof output from prove method
   * @param templateType - Type of verifier template ('groth16', 'plonk', 'fflonk')
   * @returns Promise<string> - Solidity contract code
   */
  async exportSolidityVerifier(
    proofOutput: ProofOutput,
    templateType?: 'groth16' | 'plonk' | 'fflonk'
  ): Promise<string>;

  /**
   * Export Solidity verifier contract (manual bit size)
   * @param bitSize - Bit size for the circuit
   * @param templateType - Type of verifier template ('groth16', 'plonk', 'fflonk')
   * @returns Promise<string> - Solidity contract code
   */
  async exportSolidityVerifier(
    bitSize: number,
    templateType?: 'groth16' | 'plonk' | 'fflonk'
  ): Promise<string>;

  async exportSolidityVerifier(
    proofOutputOrBitSize: ProofOutput | number,
    templateType: 'groth16' | 'plonk' | 'fflonk' = 'groth16'
  ): Promise<string> {
    let bitSize: number;

    // Auto-detect if first parameter is ProofOutput
    if (typeof proofOutputOrBitSize === 'object' && 
        'bitSize' in proofOutputOrBitSize) {
      // New API: exportSolidityVerifier(proofOutput)
      bitSize = proofOutputOrBitSize.bitSize;
    } else {
      // Legacy API: exportSolidityVerifier(bitSize)
      bitSize = proofOutputOrBitSize as number;
    }

    const { zkey } = this.getCircuitPaths(bitSize);
    this.validatePaths('', zkey); // Only validate zkey for verifier export

    // Load template file for the specified type
    const templatePath = path.join(this.CONFIG_DIRS.templates, `verifier_${templateType}.sol.ejs`);
    if (!fs.existsSync(templatePath)) {
      throw new Error(`Template file not found at ${templatePath}`);
    }

    const template = fs.readFileSync(templatePath, 'utf8');
    const verifierCode = await zKey.exportSolidityVerifier(zkey, { groth16: template });
    
    // Optional: Apply template customizations here
    return verifierCode;
  }

  /**
   * Get available circuit configurations
   * @returns Array of supported bit sizes
   */
  getSupportedBitSizes(): number[] {
    return [...this.SUPPORTED_BIT_SIZES];
  }

}