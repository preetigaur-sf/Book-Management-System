import { inject } from "@loopback/core";
import { BrandRepository } from "../repositories/brand.repository";
import { Brand } from "../models/brand.model";
import { Count, Filter, Where } from "@loopback/repository";
import { AuthServiceProxy, UserPermissions } from "./auth-service-proxy";

export class BrandService{
    constructor(@inject('repositories.BrandRepository')
    private brandRepository: BrandRepository,

    @inject('services.AuthServiceProxy')
    private authServiceProxy:AuthServiceProxy,
) {}

    async createBrand(brand:Omit<Brand,'id'>):Promise<Brand>{
        return this.brandRepository.create(brand);
    }

    async findBrand(filter?: Filter<Brand>):Promise<Brand[]>{
        return this.brandRepository.find(filter);
    }

    async findBrandById(id:number):Promise<Brand>{
        return this.brandRepository.findById(id);
    }

    async updateBrandById(id: number, brand: Partial<Brand>,): Promise<void> {
      await this.brandRepository.updateById(id, brand);
    }
    async deleteBrandById(id:number):Promise<void>{
        await this.brandRepository.deleteById(id);
    }

    async countBrand(where?: Where<Brand>):Promise<Count>{
        return this.brandRepository.count(where);
    }

    async getUserPermission(authorization:string):Promise<UserPermissions>{
        return this.authServiceProxy.getUserPermissions(authorization);
    }
}