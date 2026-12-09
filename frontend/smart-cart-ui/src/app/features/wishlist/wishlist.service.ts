import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from '../../core/services/api';

@Injectable({
  providedIn: 'root',
})
export class WishlistService {

  private api = inject(Api);

  getWishlist(){
    return this.api.get<any[]>('wishlists');
  }
  addToWishlist(productId: number): Observable<any> {

    return this.api.post('wishlists', {
      product_id: productId,
    });

  }

  removeWishlist(id:number){
    return this.api.delete(`wishlists/${id}`);
  }

}