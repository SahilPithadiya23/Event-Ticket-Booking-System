const AuthService = require("../../src/services/auth.service");

const createMockDependencies = require("../helpers/mockDependencies.helper");

const {
    getValidUserData
} = require("../helpers/testData.helper");

describe("Register Unit Tests", () => {

    let authService;
    let userRepository;
    let passwordHasher;
    let tokenGenerator;

    // Initialize mocked dependencies before each test.
    beforeEach(() => {
        const mocks = createMockDependencies();

        userRepository = mocks.userRepository;
        passwordHasher = mocks.passwordHasher;
        tokenGenerator = mocks.tokenGenerator;

        // Inject mock dependencies into authentication service.
        authService = new AuthService(mocks);
    });

    test("Should register a new user successfully", async () => {

        // Arrange: configure successful mock responses.
        userRepository.findByEmail.mockResolvedValue(null);

        passwordHasher.hash.mockResolvedValue("hashedPassword");

        userRepository.create.mockResolvedValue({
            _id: "user123",
            firstName: "Sahil",
            email_id: "sahil@gmail.com",
            isActive: true
        });

        tokenGenerator.generate.mockReturnValue("jwt_token");

        // Act: call registration service.
        const result = await authService.register(
            getValidUserData()
        );

        // Assert: verify expected behavior.
        expect(userRepository.findByEmail)
            .toHaveBeenCalledWith("sahil@gmail.com");

        expect(passwordHasher.hash)
            .toHaveBeenCalledWith("Password@123");

        expect(userRepository.create)
            .toHaveBeenCalledWith(
                expect.objectContaining({
                    email_id: "sahil@gmail.com",
                    password: "hashedPassword",
                    isActive: true
                })
            );

        expect(result.token).toBe("jwt_token");
    });

    test("Should reject duplicate email", async () => {

        // Arrange: simulate an existing user.
        userRepository.findByEmail.mockResolvedValue({
            email_id: "sahil@gmail.com"
        });

        // Act and Assert: registration must fail.
        await expect(
            authService.register(getValidUserData())
        ).rejects.toThrow("Email already registered");

        // Ensure password is not hashed for duplicate accounts.
        expect(passwordHasher.hash).not.toHaveBeenCalled();
    });

    test("Should not accept isActive from user input", async () => {

        // Arrange: provide isActive as false from client.
        userRepository.findByEmail.mockResolvedValue(null);

        passwordHasher.hash.mockResolvedValue("hashedPassword");

        userRepository.create.mockResolvedValue({
            _id: "user123",
            isActive: true
        });

        tokenGenerator.generate.mockReturnValue("jwt_token");

        // Act: register user with a manipulated field.
        await authService.register(
            getValidUserData({ isActive: false })
        );

        // Assert: backend always assigns true at registration.
        expect(userRepository.create).toHaveBeenCalledWith(
            expect.objectContaining({
                isActive: true
            })
        );
    });
});