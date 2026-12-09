export interface ProductServiceProxy {
  getProductById(id: number, authorization: string): Promise<ProductResponse>;

  updateProductById(
    id: number,
    product: Partial<ProductResponse>,
    authorization: string,
  ): Promise<void>;

  updateStockInternally(
    stockUpdate: {
      product_id: number;
      stock_quantity: number;
    },
    serviceSecret: string,
  ): Promise<void>;
}

export interface ProductResponse {
  id: number;
  price: number;
  stock_quantity: number;
}