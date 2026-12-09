import { inject } from "@loopback/core";
import { CategoryService } from "../services/category.service";
import { getModelSchemaRef, param, post,get,patch,del, requestBody, response } from "@loopback/rest";
import { Category } from "../models/category.model";
import { Count, CountSchema, Filter, Where } from "@loopback/repository";
import {authorize} from 'loopback4-authorization';
export class CategoryController{
    constructor(
    @inject('services.CategoryService')
    private categoryService: CategoryService,
    ){}

   @authorize({permissions: ['category:CreateCategory']})
    @post('/categories')
    @response(200,{
        description:'Category created successfully',
        content:{
            'application/json':{
                schema:getModelSchemaRef(Category),
            },
        },
    })
    async createCategory(
        @requestBody({
            content:{
                'application/json':{
                    schema: getModelSchemaRef(Category, {
                     title: 'NewCategory',
                     exclude: ['id'],
                    }),
                },
            },
        })
        category:Omit<Category,'id'>,
    ):Promise<Category>{
        return this.categoryService.createCategory(category);
    }

    @authorize({permissions: ['category:ReadCategory']})
    @get('/categories')
    @response(200,{
        description:'List of category',
        content:{
            'application/json':{
                schema:{
                    type:'array',
                    items:getModelSchemaRef(Category),
                },
            },
        },
    })
    async findCategory(@param.filter(Category) filter?: Filter<Category>,):Promise<Category[]>{
        return this.categoryService.findCategory(filter);
    }

  @authorize({permissions: ['category:CountCategory']})
  @get('/categories/count')
  @response(200, {
    description: 'category count',
    content: {
      'application/json': {
        schema: CountSchema,
      },
    },
  })
  async countCategory(
    @param.where(Category) where?: Where<Category>,
  ): Promise<Count> {
    return this.categoryService.countCategory(where);
  }

  @authorize({permissions: ['category:ReadCategoryById']})
  @get('/categories/{id}')
  @response(200, {
    description: 'Category details',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Category),
      },
    },
  })
  async findCategoryById(
    @param.path.number('id') id: number,
  ): Promise<Category> {
    return this.categoryService.findCategoryById(id);
  }

  @authorize({permissions: ['category:UpdateCategory']})
  @patch('/categories/{id}')
  @response(204, {
    description: 'Category updated successfully',
  })
  async updateCategoryById(
    @param.path.number('id') id: number,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Category, {
            partial: true,
            exclude: ['id'],
          }),
        },
      },
    })
    category: Partial<Category>,
  ): Promise<void> {
    await this.categoryService.updateCategoryById(id, category);
  }

  @authorize({permissions: ['category:DeleteCategory']})
  @del('/categories/{id}')
  @response(204, {
    description: 'Category deleted successfully',
  })
  async deleteCategoryById(
    @param.path.number('id') id: number,
  ): Promise<void> {
    await this.categoryService.deleteCategoryById(id);
  }
}