pragma circom 2.0.0;

include "comparators.circom";

// Range proof circuit that proves a value is within [minValue, maxValue] range
// Based on patterns from fluree/example-zero-knowledge and circomlib
template RangeProof(n) {
    assert(n <= 252);
    
    // Private input - the value we want to prove is in range
    signal input value;
    
    // Public inputs - the range bounds
    signal input minValue;
    signal input maxValue;
    
    // Output signal indicating proof validity
    signal output valid;
    
    // Check value >= minValue
    component gte = GreaterEqThan(n);
    gte.in[0] <== value;
    gte.in[1] <== minValue;
    
    // Check value <= maxValue
    component lte = LessEqThan(n);
    lte.in[0] <== value;
    lte.in[1] <== maxValue;
    
    // Both conditions must be true for valid range proof
    valid <== gte.out * lte.out;
}

// Specific template for age verification (common use case)
template AgeVerification() {
    signal input age;
    signal input minAge;
    signal output isValid;
    
    // Age values typically fit in 8 bits (0-255)
    component rangeCheck = RangeProof(8);
    rangeCheck.value <== age;
    rangeCheck.minValue <== minAge;
    rangeCheck.maxValue <== 255; // Maximum reasonable age
    
    isValid <== rangeCheck.valid;
}

// Minimum value proof (for balance checks, etc.)
template MinimumProof(n) {
    assert(n <= 252);
    
    signal input value;
    signal input minValue;
    signal output valid;
    
    component gte = GreaterEqThan(n);
    gte.in[0] <== value;
    gte.in[1] <== minValue;
    
    valid <== gte.out;
}

// Replace BIT_SIZE with the desired bit size during compilation
component main = RangeProof(BIT_SIZE);