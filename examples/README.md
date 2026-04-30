# Range Proof Examples

This directory contains practical examples demonstrating how to use `@zkthings/range-proof-evm` in real-world scenarios.

## Available Examples

### 1. Age Verification (`age-verification.js`)
Demonstrates proving someone is 18+ without revealing their exact age.

**Use cases:**
- Online platforms requiring age verification
- Age-restricted content/services
- Compliance with age-related regulations

**Run:**
```bash
npm run build
node examples/age-verification.js
```

## Running Examples

All examples require the package to be built first:

```bash
# Build the package
npm run build

# Run any example
node examples/<example-name>.js
```

## Example Structure

Each example demonstrates:
1. Problem scenario (what needs to be proven)
2. Proof generation (prover side)
3. Proof verification (verifier side)
4. Privacy guarantees (what's revealed vs. what's private)

## Contributing Examples

Have an interesting use case? Add it here! Good examples:
- Income verification for loans
- Credit score ranges for financial services
- Test scores for educational platforms
- Sensor readings within acceptable ranges
