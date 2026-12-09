import { inject } from "@loopback/core";
import { CategoryRepository } from "../repositories/category.repository";
import { Category } from "../models/category.model";
import { Count, Filter, Where } from "@loopback/repository";

export class CategoryService{
    constructor(@inject('repositories.CategoryRepository')
    private categoryRepository: CategoryRepository,) {}

    async createCategory(category:Omit<Category,'id'>):Promise<Category>{
        return this.categoryRepository.create(category);
    }

    async findCategory(filter?: Filter<Category>):Promise<Category[]>{
        return this.categoryRepository.find(filter);
    }

    async findCategoryById(id:number):Promise<Category>{
        return this.categoryRepository.findById(id);
    }

    async updateCategoryById(id: number, category: Partial<Category>,): Promise<void> {
      await this.categoryRepository.updateById(id, category);
    }
    async deleteCategoryById(id:number):Promise<void>{
        await this.categoryRepository.deleteById(id);
    }

    async countCategory(where?: Where<Category>):Promise<Count>{
        return this.categoryRepository.count(where);
    }
}