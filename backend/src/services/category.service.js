
const ApiError = require("../utils/ApiError");

// Service handles category business rules.
// Database dependencies are injected through the constructor.
class CategoryService {
    constructor({ categoryRepository, eventRepository }) {
        this.categoryRepository = categoryRepository;
        this.eventRepository = eventRepository;
    }

    // Create a new category.
    async createCategory(input) {
        const name = input.name.trim().toLowerCase();

        // Prevent duplicate category names.
        const existing = await this.categoryRepository.findByName(name);

        if (existing) {
            throw new ApiError(409, "Category already exists.");
        }

        return this.categoryRepository.create({
            name,
            description: input.description?.trim() || ""
        });
    }

    // Return all available categories.
    async getAllCategories() {
        return this.categoryRepository.findAll();
    }

    // Find category by MongoDB ID.
    async getCategoryById(id) {
        const category = await this.categoryRepository.findById(id);

        if (!category) {
            throw new ApiError(404, "Category not found.");
        }

        return category;
    }

    // Update an existing category.
    async updateCategory(id, input) {
        const existing = await this.categoryRepository.findById(id);

        if (!existing) {
            throw new ApiError(404, "Category not found.");
        }

        const updates = {};

        if (input.name !== undefined) {
            const name = input.name.trim().toLowerCase();

            const duplicate =
                await this.categoryRepository.findByName(name);

            if (duplicate && duplicate._id.toString() !== id.toString()) {
                throw new ApiError(409, "Category already exists.");
            }

            updates.name = name;
        }

        if (input.description !== undefined) {
            updates.description = input.description.trim();
        }

        return this.categoryRepository.updateById(id, updates);
    }

    // Delete only categories that are not used by any event.
    async deleteCategory(id) {
        const category = await this.categoryRepository.findById(id);

        if (!category) {
            throw new ApiError(404, "Category not found.");
        }

        // Check whether events reference this category.
        const eventCount =
            await this.eventRepository.countByCategoryId(id);

        if (eventCount > 0) {
            throw new ApiError(
                409,
                "Cannot delete category because events are using it."
            );
        }

        return this.categoryRepository.deleteById(id);
    }
}

module.exports = CategoryService;
