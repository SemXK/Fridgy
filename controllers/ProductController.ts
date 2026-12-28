import { UserFridgeList } from "@/constants/interfaces/pivots";
import {
  CartItemInterface,
  Fridge,
  FridgeAction,
  PaginatedResponse,
  Product,
  ProductListHomePageResponse,
  ProductType,
  UnassignedProduct,
} from "@/constants/interfaces/productInterface";
import { AddProductToQuantityPayload, AvailableProductPayload, HomaPageFilterPayload, RemoveUserFromFridgePayload } from "@/constants/interfaces/requestPayloads/productPayloads";
import { AxiosError, AxiosResponse } from "axios";
import { Controller } from "./Controller";



export abstract class ProductController extends Controller {
  // % Tipi prodotto
  static getProductTypes = async (): Promise<ProductType[] | AxiosError> => {
    return await this.basicGetCall("products/product-types").then((res: AxiosResponse<ProductType[]>) => {
      if (res.status === 200) {
        const productTypes: ProductType[] = (res as AxiosResponse).data;
        return productTypes;
      }
      return new AxiosError("Unexpected response status: " + res.status);
    });
  };

  // % Prodotti
  /**
   * Get's a list of products, filtered based on users' behaiviour / preferences
   * @param textQuery text to filter products
   * @returns various lists of filtered products
   */
  static getShopProducts = async (payload: HomaPageFilterPayload): Promise<ProductListHomePageResponse | AxiosError> => {
    return await this.authenticatedPostCall(`products/shop-products?page=${payload.pageNumber}`, payload)
      .then((res: AxiosResponse<ProductListHomePageResponse[]>) => {
        if (res.status === 200) {
          const paginatedResponse: ProductListHomePageResponse = (res as AxiosResponse).data;
          return paginatedResponse;
        } else if (res.status === 401) {
          throw new AxiosError("Invalid Credentials");
        }
        return new AxiosError("Unexpected response status: " + res.status);
      })
      .catch((e) => {
        return e;
      });
  };
  /**
   * Creates (id = undefined) or edits a product
   * @param formData
   * @returns the product created / edited
   */
  static setProduct = async (formData: FormData): Promise<Product> => {
    const response = await this.basicPostCall("products/set-product", formData);
    if (response.status === 200) return response.data;
    // else if (response.status === 401) throw new AxiosError("Invalid Credentials");
    else {
      throw new AxiosError("Unexpected response status: " + response.data);
    }
  };
  static getProduct = async (productId: number | string): Promise<Product | AxiosError> => {
    return await this.basicGetCall(`products/get-product/${productId}`).then((res: AxiosResponse<Product>) => {
      if (res.status === 200) {
        return res.data;
      }
      return new AxiosError("Unexpected response status: " + res.status);
    });
  };
  /**
   * get a list of all user's product that havent been yet assigned to a fridge
   * @returns
   */
  static getUnassignedProducts = async (): Promise<UnassignedProduct[] | AxiosError> => {
    return await this.authenticatedGetCall(`products/get-unassigned-products`).then((res: AxiosResponse<UnassignedProduct[]>) => {
      if (res.status === 200) {
        return res.data;
      } else {
        return res as unknown as AxiosError;
      }
    });
  };
    /**
   * get a list of all products the producer can add to his store
   * @returns
   */
  static getAvailableProducts = async (payload: AvailableProductPayload): Promise<PaginatedResponse<Product> | AxiosError> => {
    return await this.authenticatedPostCall(`producer/products/get-available-products?page=${payload.pageNumber}`, payload)
      .then((res: AxiosResponse<PaginatedResponse<Product>>) => {
        if (res.status === 200) {
          return res.data;
        } 
        else {
          throw new Error("Error during product fetch");
        }
      });
  };
  static addProductsToStore = async (payload: AddProductToQuantityPayload): Promise<string | AxiosError> => {
    return await this.authenticatedPostCall(`producer/products/add-products-to-store`, payload)
      .then((res: AxiosResponse<string>) => {
        if (res.status === 200) {
          return res.data;
        } 
        else {
          throw new Error("Error during product product addition");
        }
      });
  };
  
  // % Cart
  static getCartItems = async (): Promise<CartItemInterface[] | AxiosError> => {
    return await this.authenticatedGetCall("products/get-cart")
      .then((res: AxiosResponse<CartItemInterface[]>) => {
        if (res.status === 200) {
          const cartList: CartItemInterface[] = (res as AxiosResponse).data;
          return cartList;
        } else if (res.status === 401) {
          throw new AxiosError("Invalid Credentials");
        }
        return new AxiosError("Unexpected response status: " + res.status);
      })
      .catch((e) => {
        return e as AxiosError;
      });
  };
  static addItemToCart = async (productId: number): Promise<CartItemInterface[] | AxiosError> => {
    return await this.authenticatedPostCall("products/add-to-cart", { productId })
      .then((res: AxiosResponse<CartItemInterface[]>) => {
        if (res.status === 200) {
          return res.data;
        } else if (res.status === 401) {
          throw new AxiosError("Invalid Credentials");
        }
        return new AxiosError("Unexpected response status: " + res.status);
      })
      .catch((e) => {
        return e as AxiosError;
      });
  };
  static removeItemFromCart = async (productId: number): Promise<CartItemInterface[] | AxiosError> => {
    return await this.authenticatedPostCall("products/remove-from-cart", { productId })
      .then((res: AxiosResponse<CartItemInterface[]>) => {
        if (res.status === 200) {
          return res.data;
        } else if (res.status === 401) {
          throw new AxiosError("Invalid Credentials");
        }
        return new AxiosError("Unexpected response status: " + res.status);
      })
      .catch((e) => {
        return e as AxiosError;
      });
  };

  // % Inventario
  static getFridges = async (): Promise<Fridge[] | AxiosError> => {
    return await this.authenticatedGetCall("products/get-fridges")
      .then((res: AxiosResponse<CartItemInterface[]>) => {
        if (res.status === 200) {
          const fridgeList = (res as AxiosResponse).data;
          return fridgeList.fridges;
        } else if (res.status === 401) {
          throw new AxiosError("Invalid Credentials");
        }
        return new AxiosError("Unexpected response status: " + res.status);
      })
      .catch((e) => {
        throw e as AxiosError;
      });
  };
  static getFridgeDetail = async (fridgeId: number): Promise<Fridge | AxiosError> => {
    return await this.authenticatedGetCall(`products/get-fridge-detail/${fridgeId}`)
      .then((res: AxiosResponse<Fridge>) => {
        if (res.status === 200) {
          const fridge = (res as AxiosResponse).data;
          return fridge;
        } else if (res.status === 401) {
          throw new AxiosError("Invalid Credentials");
        }
        return new AxiosError("Unexpected response status: " + res.status);
      })
      .catch((e) => {
        throw e as AxiosError;
      });
  };
  static createFridge = async (fridgeForm: Partial<Fridge>): Promise<boolean | AxiosError> => {
    return await this.authenticatedPostCall("products/create-fridge", fridgeForm)
      .then((res: AxiosResponse<CartItemInterface[]>) => {
        if (res.status === 200) {
          return true;
        } else if (res.status === 401) {
          throw new AxiosError("Invalid Credentials");
        }
        return new AxiosError("Unexpected response status: " + res.status);
      })
      .catch((e) => {
        throw e as AxiosError;
      });
  };
  static deleteFridge = async (fridgeId: number): Promise<boolean | AxiosError> => {
    return await this.authenticatedDeleteCall(`products/delete-fridge/${fridgeId}`)
      .then((res: AxiosResponse<CartItemInterface[]>) => {
        if (res.status === 200) {
          return true;
        } else if (res.status === 401) {
          throw new AxiosError("Invalid Credentials");
        }
        return new AxiosError("Unexpected response status: " + res.status);
      })
      .catch((e) => {
        throw e as AxiosError;
      });
  };
  static assignProductToFridge = async (fridgeId: number, unsignedProductId: number, quantity?: number): Promise<string | AxiosError> => {
    return await this.authenticatedPostCall(`products/assign-to-fridge`, { fridgeId, unsignedProductId, quantity })
      .then((res: AxiosResponse<Fridge>) => {
        if (res.status === 200) {
          const fridge = (res as AxiosResponse).data;
          return fridge;
        } else if (res.status === 401) {
          throw new AxiosError("Invalid Credentials");
        }
        throw new Error("Unexpected response status: " + res.status);
        // return new AxiosError();
      })
      .catch((e) => {
        throw e as AxiosError;
      });
  };
  static getFridgeHistory = async (fridgeId: string, startDate: Date, endDate: Date): Promise<FridgeAction[] | AxiosError> => {
    return await this.authenticatedPostCall(`products/get-fridge-history/${fridgeId}`, { startDate, endDate })
      .then((res: AxiosResponse<Fridge>) => {
        if (res.status === 200) {
          const fridge = (res as AxiosResponse).data;
          return fridge;
        } else if (res.status === 401) {
          throw new AxiosError("Invalid Credentials");
        }
        throw new Error("Unexpected response status: " + res.status);
      })
      .catch((e) => {
        throw e as AxiosError;
      });
  };
  static editFridge = async (fridgeId: string, fridgeForm: Partial<Fridge>): Promise<Fridge | AxiosError> => {
    return await this.authenticatedPutCall(`products/edit-fridge/${fridgeId}`, fridgeForm)
      .then((res: AxiosResponse<Fridge>) => {
        if (res.status === 200) {
          const fridge = (res as AxiosResponse).data;
          return fridge;
        } else if (res.status === 401) {
          throw new AxiosError("Invalid Credentials");
        }
        throw new Error("Unexpected response status: " + res.status);
      })
      .catch((e) => {
        throw e as AxiosError;
      });
  };
  static getFridgeUserList = async (fridgeId: string): Promise<UserFridgeList[] | AxiosError> => {
    return await this.authenticatedGetCall(`products/list-fridge-users/${fridgeId}`)
      .then((res: AxiosResponse<{userList: UserFridgeList[]}>) => {
        if (res.status === 200) {
          const userList = (res as AxiosResponse).data.userList;
          return userList;
        } else if (res.status === 401) {
          throw new AxiosError("Invalid Credentials");
        }
        throw new Error("Unexpected response status: " + res.status);
      })
      .catch((e) => {
        throw e as AxiosError;
      });
  };
  static removeUserFromFridge = async (payload: RemoveUserFromFridgePayload): Promise<boolean | AxiosError> => {
    return await this.authenticatedPostCall(`products/remove-user-from-fridge`, payload)
      .then((res) => {
        if (res.status === 200) {
          return true
        } 
        throw new Error("Unexpected response status: " + res.status);
      })
      .catch((e) => {
        throw e as AxiosError;
      });
  };
  /**
   * 
   * @param payload Object with these params
   * @key productId the id of the consumed product
   * @key fridgeId the id of the fridge
   * @key the quantity remained
   * @key prevQuantity the quantity before consuming the product
   */
  static consumeProduct = async (payload: {productId: number, fridgeId: number, quantity: number, prevQuantity: number}): Promise<boolean | AxiosError> => {
    return await this.authenticatedPostCall(`products/consume-product`, payload)
      .then((res: AxiosResponse<Fridge>) => {
        if (res.status === 200) {
          return true;
        } else if (res.status === 401) {
          throw new AxiosError("Invalid Credentials");
        }
        throw new Error("Unexpected response status: " + res.status);
      })
      .catch((e) => {
        throw e as AxiosError;
      });
  };
  static getRequestedProduct = async (fridgeId: string): Promise<Product[] | AxiosError> => {
    return await this.authenticatedGetCall(`products/requested-products/${fridgeId}`)
      .then((res: AxiosResponse<Product[]>) => {
        if (res.status === 200) {
          return res.data;
        } 
        else if (res.status === 401) {
          throw new AxiosError("Invalid Credentials");
        }
        throw new Error("Unexpected response status: " + res.status);
      })
      .catch((e) => {
        throw e as AxiosError;
      });
  };
  /**
   * Request a list that is needed in a given fridge
   * @param productIds an array  of product's ids 
   * @param fridgeId the fridge these products will be added
   * @returns an array of products requested (trimmed anything that's already requested)
   */
  static requestProducts = async (productIds: number[], fridgeId: string): Promise<Product[] | AxiosError> => {
    return await this.authenticatedPostCall(`products/request-product-for-fridge`, {productIds, fridgeId})
      .then((res: AxiosResponse<Product[]>) => {
        if (res.status === 200) {
          return res.data;
        } 
        else if (res.status === 401) {
          throw new AxiosError("Invalid Credentials");
        }
        throw new Error("Unexpected response status: " + res.status);
      })
      .catch((e) => {
        throw e as AxiosError;
      });
  };
}
