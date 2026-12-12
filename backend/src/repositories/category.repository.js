
const Category = require("../models/category.model");

// Repository handles database operations only.
class CategoryRepository {
    constructor(CategoryModel = Category) {
        this.Category = CategoryModel;
    }

    create(data) {
        return this.Category.create(data);
    }

    findAll() {
        return this.Category.find().sort({ name: 1 });
    }

    findById(id) {
        return this.Category.findById(id);
    }

    findByName(name) {
        return this.Category.findOne({
            name: name.toLowerCase().trim()
        });
    }

    updateById(id, updates) {
        return this.Category.findByIdAndUpdate(
            id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );
    }

    deleteById(id) {
        return this.Category.findByIdAndDelete(id);
    }
}

module.exports = CategoryRepository;
