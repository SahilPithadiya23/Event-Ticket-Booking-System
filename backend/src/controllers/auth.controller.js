// Controller handles HTTP requests and responses.
class AuthController {

    // Receive service through dependency injection.
    constructor(authService) {
        this.authService = authService;

        // Preserve this when methods are used as Express callbacks.
        this.register = this.register.bind(this);
        this.login = this.login.bind(this);
    }

    // Handle registration requests.
    async register(req, res, next) {
        try {
            const result = await this.authService.register(req.body);

            return res.status(201).json({
                success: true,
                message: "Registration successful",
                data: result
            });

        } catch (error) {
            next(error);
        }
    }

    // Handle login requests.
    async login(req, res, next) {
        try {
            const result = await this.authService.login(req.body);

            return res.status(200).json({
                success: true,
                message: "Login successful",
                data: result
            });

        } catch (error) {
            next(error);
        }
    }
}

// Export controller class.
module.exports = AuthController;