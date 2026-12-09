export interface ProductModel{
    id : number,
    name : string,
    sku : string,
    description : string,
    price : number,
    stock : number,
    isActive : boolean,
    createdAt : string,
    categoryId : number
}