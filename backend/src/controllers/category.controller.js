
class CategoryController {
    constructor({ categoryService }) {
        this.categoryService = categoryService;

        this.create = this.create.bind(this);
        this.list = this.list.bind(this);
        this.getById = this.getById.bind(this);
        this.update = this.update.bind(this);
        this.remove = this.remove.bind(this);
    }

    // Create category.
    async create(req, res, next) {
        try {
            const category =
                await this.categoryService.createCategory(req.body);

            return res.status(201).json({
                success: true,
                message: "Category created successfully.",
                data: category
            });
        } catch (error) {
            next(error);
        }
    }

    // Get all categories.
    async list(req, res, next) {
        try {
            const categories =
                await this.categoryService.getAllCategories();

            return res.status(200).json({
                success: true,
                count: categories.length,
                data: categories
            });
        } catch (error) {
            next(error);
        }
    }

    // Get category by ID.
    async getById(req, res, next) {
        try {
            const category =
                await this.categoryService.getCategoryById(req.params.id);

            return res.status(200).json({
                success: true,
                data: category
            });
        } catch (error) {
            next(error);
        }
    }

    // Update category.
    async update(req, res, next) {
        try {
            const category =
                await this.categoryService.updateCategory(
                    req.params.id,
                    req.body
                );

            return res.status(200).json({
                success: true,
                message: "Category updated successfully.",
                data: category
            });
        } catch (error) {
            next(error);
        }
    }

    // Delete category.
    async remove(req, res, next) {
        try {
            await this.categoryService.deleteCategory(req.params.id);

            return res.status(200).json({
                success: true,
                message: "Category deleted successfully."
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = CategoryController;
