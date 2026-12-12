
const CategoryService = require("../../src/services/category.service");
const ApiError = require("../../src/utils/ApiError");

describe("CategoryService", () => {
    let categoryRepository;
    let eventRepository;
    let service;

    beforeEach(() => {
        categoryRepository = {
            create: jest.fn(async data => ({
                _id: "cat-1",
                ...data
            })),
            findAll: jest.fn().mockResolvedValue([]),
            findById: jest.fn().mockResolvedValue({
                _id: "cat-1",
                name: "concert"
            }),
            findByName: jest.fn().mockResolvedValue(null),
            updateById: jest.fn(),
            deleteById: jest.fn()
        };

        eventRepository = {
            countByCategoryId: jest.fn().mockResolvedValue(0)
        };

        service = new CategoryService({
            categoryRepository,
            eventRepository
        });
    });

    test("should create category with lowercase name", async () => {
        const result = await service.createCategory({
            name: "CONCERT",
            description: "Music events"
        });

        expect(result.name).toBe("concert");

        expect(categoryRepository.create).toHaveBeenCalledWith({
            name: "concert",
            description: "Music events"
        });
    });

    test("should reject duplicate category", async () => {
        categoryRepository.findByName.mockResolvedValue({
            _id: "existing",
            name: "concert"
        });

        await expect(
            service.createCategory({
                name: "concert",
                description: "Music"
            })
        ).rejects.toMatchObject({
            statusCode: 409
        });

        expect(categoryRepository.create).not.toHaveBeenCalled();
    });

    test("should prevent deleting category used by events", async () => {
        eventRepository.countByCategoryId.mockResolvedValue(3);

        await expect(
            service.deleteCategory("cat-1")
        ).rejects.toMatchObject({
            statusCode: 409
        });

        expect(categoryRepository.deleteById)
            .not.toHaveBeenCalled();
    });

    test("should delete category when no events use it", async () => {
        categoryRepository.deleteById.mockResolvedValue({
            _id: "cat-1",
            name: "concert"
        });

        const result = await service.deleteCategory("cat-1");

        expect(result.name).toBe("concert");

        expect(categoryRepository.deleteById)
            .toHaveBeenCalledWith("cat-1");
    });

    test("should reject deletion of nonexistent category", async () => {
        categoryRepository.findById.mockResolvedValue(null);

        await expect(
            service.deleteCategory("invalid-id")
        ).rejects.toMatchObject({
            statusCode: 404
        });

        expect(categoryRepository.deleteById)
            .not.toHaveBeenCalled();
    });

    test("should reject updating nonexistent category", async () => {
        categoryRepository.findById.mockResolvedValue(null);

        await expect(
            service.updateCategory("invalid-id", {
                name: "sports"
            })
        ).rejects.toMatchObject({
            statusCode: 404
        });
    });
});
