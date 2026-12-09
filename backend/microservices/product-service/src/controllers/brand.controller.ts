import { inject } from "@loopback/core";
import { BrandService } from "../services/brand.service";
import { getModelSchemaRef, param, post,get,patch,del, requestBody, response } from "@loopback/rest";
import { Brand } from "../models/brand.model";
import { Count, CountSchema, Filter, Where } from "@loopback/repository";
import {authorize} from 'loopback4-authorization';
export class BrandController{
    constructor(
    @inject('services.BrandService')
    private brandService: BrandService,
    ){}

    @authorize({permissions: ['brand:CreateBrand']})
    @post('/brands')
    @response(200,{
        description:'Brand created successfully',
        content:{
            'application/json':{
                schema:getModelSchemaRef(Brand),
            },
        },
    })
    async createBrand(
        @requestBody({
            content:{
                'application/json':{
                    schema:getModelSchemaRef(Brand,{
                        exclude:['id'],
                    }),
                },
            },
        })
        brand:Omit<Brand,'id'>,
    ):Promise<Brand>{
        return this.brandService.createBrand(brand);
    }

    @authorize({permissions: ['brand:ReadBrand']})
    @get('/brands')
    @response(200,{
        description:'List of Brands',
        content:{
            'application/json':{
                schema:{
                    type:'array',
                    items:getModelSchemaRef(Brand),
                },
            },
        },
    })
    async findBrand(@param.filter(Brand) filter?: Filter<Brand>,):Promise<Brand[]>{
        return this.brandService.findBrand(filter);
    }

  @authorize({permissions: ['brand:CountBrand']})
  @get('/brands/count')
  @response(200, {
    description: 'Brand count',
    content: {
      'application/json': {
        schema: CountSchema,
      },
    },
  })
  async countBrands(
    @param.where(Brand) where?: Where<Brand>,
  ): Promise<Count> {
    return this.brandService.countBrand(where);
  }

  @authorize({permissions: ['brand:ReadBrandById']})
  @get('/brands/{id}')
  @response(200, {
    description: 'Brand details',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Brand),
      },
    },
  })
  async findBrandById(
    @param.path.number('id') id: number,
  ): Promise<Brand> {
    return this.brandService.findBrandById(id);
  }

  @authorize({permissions: ['brand:UpdateBrand']})
  @patch('/brands/{id}')
  @response(204, {
    description: 'Brand updated successfully',
  })
  async updateBrandById(
    @param.path.number('id') id: number,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Brand, {
            partial: true,
            exclude: ['id'],
          }),
        },
      },
    })
    brand: Partial<Brand>,
  ): Promise<void> {
    await this.brandService.updateBrandById(id, brand);
  }

  @authorize({permissions: ['brand:DeleteBrand']})
  @del('/brands/{id}')
  @response(204, {
    description: 'Brand deleted successfully',
  })
  async deleteBrandById(
    @param.path.number('id') id: number,
  ): Promise<void> {
    await this.brandService.deleteBrandById(id);
  }
}