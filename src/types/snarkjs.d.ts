declare module 'snarkjs' {
  export namespace groth16 {
    function fullProve(input: any, wasmPath: string, zkeyPath: string): Promise<{
      proof: any;
      publicSignals: string[];
    }>;
    
    function verify(vKey: any, publicSignals: string[], proof: any): Promise<boolean>;
  }

  export namespace zKey {
    function exportSolidityVerifier(zkeyPath: string, templates?: any): Promise<string>;
    function exportVerificationKey(zkeyPath: string): Promise<any>;
    function newZKey(r1csPath: string, ptauPath: string, zkeyPath: string, logger?: any): Promise<void>;
    function contribute(oldZkeyPath: string, newZkeyPath: string, name: string, entropy?: string, logger?: any): Promise<void>;
  }

  export namespace powersOfTau {
    function newAccumulator(curve: any, power: number, fileName: string, logger?: any): Promise<void>;
    function contribute(oldPtauFilename: string, newPTauFilename: string, name: string, entropy?: string, logger?: any): Promise<void>;
    function beacon(oldPtauFilename: string, newPTauFilename: string, name: string, beaconHash: string, numIterationsExp: number, logger?: any): Promise<void>;
    function verify(ptauFilename: string, logger?: any): Promise<boolean>;
    function truncate(ptauFilename: string, template: string, logger?: any): Promise<void>;
  }

  export type Groth16Proof = {
    pi_a: [string, string, string];
    pi_b: [[string, string], [string, string], [string, string]];
    pi_c: [string, string, string];
    protocol: string;
    curve: string;
  };
}