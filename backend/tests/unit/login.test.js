const AuthService = require("../../src/services/auth.service");

const createMockDependencies = require("../helpers/mockDependencies.helper");

const {
    getValidLoginData
} = require("../helpers/testData.helper");

describe("Login Unit Tests", () => {

    let authService;
    let userRepository;
    let passwordHasher;
    let tokenGenerator;

    // Initialize mocks before each test.
    beforeEach(() => {
        const mocks = createMockDependencies();

        userRepository = mocks.userRepository;
        passwordHasher = mocks.passwordHasher;
        tokenGenerator = mocks.tokenGenerator;

        authService = new AuthService(mocks);
    });

    test("Should login with correct credentials", async () => {

        // Arrange: simulate an existing active account.
        userRepository.findByEmail.mockResolvedValue({
            _id: "user123",
            email_id: "sahil@gmail.com",
            password: "hashedPassword",
            isActive: true
        });

        passwordHasher.compare.mockResolvedValue(true);

        tokenGenerator.generate.mockReturnValue("jwt_token");

        // Act: authenticate user.
        const result = await authService.login(
            getValidLoginData()
        );

        // Assert: check service behavior.
        expect(userRepository.findByEmail)
            .toHaveBeenCalledWith("sahil@gmail.com");

        expect(passwordHasher.compare)
            .toHaveBeenCalledWith(
                "Password@123",
                "hashedPassword"
            );

        expect(result.token).toBe("jwt_token");
    });

    test("Should reject incorrect password", async () => {

        userRepository.findByEmail.mockResolvedValue({
            _id: "user123",
            email_id: "sahil@gmail.com",
            password: "hashedPassword",
            isActive: true
        });

        passwordHasher.compare.mockResolvedValue(false);

        await expect(
            authService.login(
                getValidLoginData({
                    password: "WrongPassword@123"
                })
            )
        ).rejects.toThrow("Invalid email or password");

        expect(tokenGenerator.generate).not.toHaveBeenCalled();
    });

    test("Should reject non-existing email", async () => {

        // Simulate account not found.
        userRepository.findByEmail.mockResolvedValue(null);

        await expect(
            authService.login(getValidLoginData())
        ).rejects.toThrow("Invalid email or password");

        expect(passwordHasher.compare).not.toHaveBeenCalled();
    });

    test("Should reject inactive account", async () => {

        userRepository.findByEmail.mockResolvedValue({
            _id: "user123",
            email_id: "sahil@gmail.com",
            password: "hashedPassword",
            isActive: false
        });

        await expect(
            authService.login(getValidLoginData())
        ).rejects.toThrow("Account is inactive");

        expect(passwordHasher.compare).not.toHaveBeenCalled();
    });
});