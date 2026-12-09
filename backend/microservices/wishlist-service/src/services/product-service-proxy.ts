export interface ProductResponse{
    id:number;
    price:number;
    stock_quantity: number;
}

export interface ProductServiceProxy{
  getProductById(
     id:number,
     authorization:string,
  ):Promise<ProductResponse>;
  getProducts(authorization:string,):Promise<ProductResponse[]>;
}
