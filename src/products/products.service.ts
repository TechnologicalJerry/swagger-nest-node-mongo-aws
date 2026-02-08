import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './entities/product.entity';
import { ProductDocument, ProductModel } from './schemas/product.schema';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(ProductModel.name)
    private productModel: Model<ProductDocument>,
  ) {}

  private docToProduct(doc: ProductDocument): Product {
    const obj = doc.toObject();
    const { _id, __v, ...rest } = obj as unknown as { _id: unknown; __v?: number; [k: string]: unknown };
    return { id: String(_id), ...rest } as Product;
  }

  async create(createProductDto: CreateProductDto): Promise<Product> {
    const doc = await this.productModel.create({
      name: createProductDto.name,
      description: createProductDto.description ?? '',
      price: createProductDto.price ?? 0,
    });
    return this.docToProduct(doc);
  }

  async findAll(): Promise<Product[]> {
    const docs = await this.productModel.find().exec();
    return docs.map((d) => this.docToProduct(d));
  }

  async findOne(id: string): Promise<Product> {
    const doc = await this.productModel.findById(id).exec();
    if (!doc) throw new NotFoundException(`Product #${id} not found`);
    return this.docToProduct(doc);
  }

  async update(id: string, updateProductDto: UpdateProductDto): Promise<Product> {
    const doc = await this.productModel.findByIdAndUpdate(
      id,
      { $set: updateProductDto },
      { new: true },
    ).exec();
    if (!doc) throw new NotFoundException(`Product #${id} not found`);
    return this.docToProduct(doc);
  }

  async remove(id: string): Promise<void> {
    const result = await this.productModel.findByIdAndDelete(id).exec();
    if (!result) throw new NotFoundException(`Product #${id} not found`);
  }
}
