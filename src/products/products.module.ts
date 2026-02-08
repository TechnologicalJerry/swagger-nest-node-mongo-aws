import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { AuthModule } from '../auth/auth.module';
import { ProductModel, ProductSchemaDefinition } from './schemas/product.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: ProductModel.name, schema: ProductSchemaDefinition }]),
    AuthModule,
  ],
  controllers: [ProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}
