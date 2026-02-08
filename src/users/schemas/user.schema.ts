import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { UserRole } from '../roles.enum';

export type UserDocument = HydratedDocument<UserModel>;

@Schema({ timestamps: true, collection: 'users' })
export class UserModel {
  @Prop({ required: true })
  firstName: string;

  @Prop({ required: true })
  lastName: string;

  @Prop({ required: true, unique: true, lowercase: true })
  userName: string;

  @Prop({ required: true, unique: true, lowercase: true })
  email: string;

  @Prop({ required: true, select: true })
  password: string;

  @Prop({ type: String, required: true, enum: UserRole, default: UserRole.User })
  role: UserRole;

  @Prop()
  phone?: string;

  @Prop()
  gender?: string;

  @Prop()
  dob?: string;

  @Prop()
  resetToken?: string;

  @Prop()
  resetTokenExpiry?: Date;
}

export const UserSchemaDefinition = SchemaFactory.createForClass(UserModel);
