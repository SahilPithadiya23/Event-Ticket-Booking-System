// Authentication service contains registration and login business rules.
class AuthService {

    // Dependencies are injected to follow Dependency Inversion.
    constructor({ userRepository, passwordHasher, tokenGenerator }) {
        this.userRepository = userRepository;
        this.passwordHasher = passwordHasher;
        this.tokenGenerator = tokenGenerator;
    }

    // Register a new account.
    async register(userData) {

        const email = userData.email_id.toLowerCase().trim();

        // Prevent registration with an existing email.
        const existingUser = await this.userRepository.findByEmail(email);

        if (existingUser) {
            throw new Error("Email already registered");
        }

        // Hash password before storing it.
        const hashedPassword = await this.passwordHasher.hash(
            userData.password
        );

        // Build trusted user data; never accept isActive from the request.
        const newUser = await this.userRepository.create({
            firstName: userData.firstName,
            lastName: userData.lastName,
            mobileNo: userData.mobileNo,
            email_id: email,
            password: hashedPassword,
            isActive: true,
            role: "user"
        });

        // Generate authentication token after successful registration.
        const token = this.tokenGenerator.generate(newUser);

        return {
            user: newUser,
            token
        };
    }

    // Authenticate an existing user.
    async login(loginData) {

        const email = loginData.email_id.toLowerCase().trim();

        // Find account using email.
        const user = await this.userRepository.findByEmail(email);

        // Use a generic message to avoid exposing account existence.
        if (!user) {
            throw new Error("Invalid email or password");
        }

        // Reject disabled accounts.
        if (!user.isActive) {
            throw new Error("Account is inactive");
        }

        // Verify entered password against stored hash.
        const isPasswordValid = await this.passwordHasher.compare(
            loginData.password,
            user.password
        );

        if (!isPasswordValid) {
            throw new Error("Invalid email or password");
        }

        // Generate JWT after successful authentication.
        const token = this.tokenGenerator.generate(user);

        // Never return password hash to the client.
        const safeUser = {
            _id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            mobileNo: user.mobileNo,
            email_id: user.email_id,
            isActive: user.isActive,
            role: user.role
        };

        return {
            user: safeUser,
            token
        };
    }
}

// Export service class for dependency injection.
module.exports = AuthService;