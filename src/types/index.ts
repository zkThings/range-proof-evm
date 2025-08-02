import { Groth16Proof } from 'snarkjs';

export interface RangeConfig {
  baseDir?: string;
  circuits?: {
    wasmDir?: string;
    zkeyDir?: string;
    verificationDir?: string;
  };
  templatesDir?: string;
  bitSize?: number;
}

export interface ProofOutput {
  proof: any;
  publicSignals: string[];
  minValue: string;
  maxValue?: string;
  bitSize: number;
}

export interface SetupConfig {
  curves: string[];
  entropySources?: string[];
  verbose?: boolean;
}

export interface SetupResult {
  success: boolean;
  curves: string[];
  message?: string;
}

export interface ProofResult {
  success: boolean;
  proof?: any;
  publicSignals?: string[];
  error?: string;
}

export { Groth16Proof };

// Supported bit sizes for range proofs
export const SUPPORTED_BIT_SIZES = [8, 16, 32, 64] as const;
export type BitSize = typeof SUPPORTED_BIT_SIZES[number];

// Common use case configurations
export const COMMON_CONFIGS = {
  AGE_VERIFICATION: { bitSize: 8, maxValue: 255 },
  BALANCE_CHECK: { bitSize: 64, maxValue: Number.MAX_SAFE_INTEGER },
  SCORE_RANGE: { bitSize: 16, maxValue: 65535 },
  PERCENTAGE: { bitSize: 8, maxValue: 100 }
} as const;