// Create reusable mocked dependencies for AuthService.
const createMockDependencies = () => {

    const userRepository = {
        findByEmail: jest.fn(),
        create: jest.fn(),
        findById: jest.fn()
    };

    const passwordHasher = {
        hash: jest.fn(),
        compare: jest.fn()
    };

    const tokenGenerator = {
        generate: jest.fn()
    };

    return {
        userRepository,
        passwordHasher,
        tokenGenerator
    };
};

module.exports = createMockDependencies;