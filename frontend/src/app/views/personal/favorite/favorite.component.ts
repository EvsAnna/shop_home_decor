import {Component, OnInit} from '@angular/core';
import {FavoriteService} from "../../../shared/services/favorite.service";
import {DefaultResponseType} from "../../../../types/default-response.type";
import {FavoriteType} from "../../../../types/favorite.type";
import {environment} from "../../../../environments/environment";
import {CartType} from "../../../../types/cart.type";
import {CartService} from "../../../shared/services/cart.service";

@Component({
  selector: 'app-favorite',
  templateUrl: './favorite.component.html',
  styleUrls: ['./favorite.component.scss']
})
export class FavoriteComponent implements OnInit {

  products: FavoriteType[] = [];
  serverStaticPath = environment.serverStaticPath;

  constructor(private favoriteService: FavoriteService,
              private cartService: CartService) {
  }

  ngOnInit(): void {
    this.favoriteService.getFavorites()
      .subscribe((data: DefaultResponseType | FavoriteType[]) => {
        if ((data as DefaultResponseType).error !== undefined) {
          const error = (data as DefaultResponseType).message;
          throw new Error(error);
        }

        const favoriteProducts = data as FavoriteType[];

        this.cartService.getCart()
          .subscribe((products: CartType | DefaultResponseType) => {
            if ((products as DefaultResponseType).error !== undefined) {
              const error = (products as DefaultResponseType).message;
              throw new Error(error);
            }
            const cartProducts = (products as CartType).items;
            favoriteProducts.map(product => {
              const productInCart = cartProducts.find(item => item.product.id === product.id);
              if (productInCart) {
                product.isCart = true;
                product.count = productInCart.quantity;
              } else {
                product.isCart = false;
                product.count = 1;
              }
              return product
            })
          })
        this.products = favoriteProducts;
      })
  }

  removeFromFavorites(id: string): void {
    this.favoriteService.removeFavorite(id).subscribe((data: DefaultResponseType) => {
      if (data.error) {
        throw new Error(data.message)
      }
      this.products = this.products.filter(item => item.id !== id);
    });
  }

  addToCart(id: string) {
    this.cartService.updateCart(id, 1).subscribe((data: CartType | DefaultResponseType) => {
      if ((data as DefaultResponseType).error !== undefined) {
        throw new Error((data as DefaultResponseType).message);
      }
      const productInCart = this.products.find(item => item.id === id)
      if (productInCart) productInCart.isCart = true;
    })
  }

  removeFromCart(id: string) {
    this.cartService.updateCart(id, 0).subscribe((data: CartType | DefaultResponseType) => {
      if ((data as DefaultResponseType).error !== undefined) {
        throw new Error((data as DefaultResponseType).message);
      }
      const productInCart = this.products.find(item => item.id === id)
      if (productInCart) {
        productInCart.isCart = false;
        productInCart.count = 1;
      }
    })
  }

  updateCount(id: string, value: number) {
    const product = this.products.find(item => item.id === id);
    if (product) {
      product.count = value;
      this.cartService.updateCart(product.id, product.count)
        .subscribe((data: CartType | DefaultResponseType) => {
          if ((data as DefaultResponseType).error !== undefined) {
            throw new Error((data as DefaultResponseType).message);
          }
        });
    }
  }
}
