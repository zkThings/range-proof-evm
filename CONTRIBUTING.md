# Contributing to @zkthings/range-proof-evm

We love your input! We want to make contributing as easy and transparent as possible.

## Development Process

1. Fork the repo
2. Clone it and install dependencies
3. Make your changes
4. Add tests for any new functionality
5. Ensure tests pass
6. Submit a pull request

## Setting Up Development Environment

```bash
git clone https://github.com/zkThings/range-proof-evm.git
cd range-proof-evm
bun install
bun run build
bun test
```

## Testing

All contributions should include appropriate tests:

```bash
# Run all tests
bun test

# Run specific test suites
bun run test:age        # Age verification tests
bun run test:range      # General range proof tests
```

## Pull Request Process

1. Ensure your code follows the existing style
2. Update documentation as needed
3. Add tests for new features
4. Ensure all tests pass
5. Update the README if needed

## License

By contributing, you agree that your contributions will be licensed under the MIT License.