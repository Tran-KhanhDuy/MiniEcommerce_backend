import { CreateProductDto, QueryProductDto, UpdateProductDto } from './products.dto';
import { ProductsService } from './products.service';
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
    create(createProductDto: CreateProductDto, req: any): Promise<import("./products.model").Products>;
    findAll(query: QueryProductDto): Promise<{
        items: any[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    findOne(id: number): Promise<any>;
    update(id: number, updateProductDto: UpdateProductDto): Promise<any>;
    deleteProduct(id: number): Promise<{
        message: string;
    }>;
}
