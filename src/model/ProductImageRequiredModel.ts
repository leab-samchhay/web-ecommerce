export interface ProductImageRequiredModel {
    productId : number,
    imageUrl : File | string,
    isPrimary : boolean
}