import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import { UserRole } from './roles.enum';
import { UserDocument, UserModel } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(UserModel.name)
    private userModel: Model<UserDocument>,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.seedDefaultAdmin();
  }

  private async seedDefaultAdmin(): Promise<void> {
    const existing = await this.userModel.findOne({ role: UserRole.Admin }).exec();
    if (existing) return;
    const hash = bcrypt.hashSync('admin123', 10);
    await this.userModel.create({
      firstName: 'Admin',
      lastName: 'User',
      userName: 'admin',
      email: 'admin@example.com',
      password: hash,
      role: UserRole.Admin,
    });
  }

  private docToUser(doc: UserDocument): User {
    const obj = doc.toObject();
    const { _id, __v, ...rest } = obj as unknown as { _id: unknown; __v?: number; [k: string]: unknown };
    return { id: String(_id), ...rest } as User;
  }

  async create(createUserDto: CreateUserDto): Promise<User> {
    const normalizedEmail = createUserDto.email.trim().toLowerCase();
    const normalizedUserName = createUserDto.userName.trim().toLowerCase();
    const existingEmail = await this.userModel.findOne({ email: normalizedEmail }).exec();
    if (existingEmail) throw new ConflictException('User with this email already exists');
    const existingUserName = await this.userModel.findOne({ userName: normalizedUserName }).exec();
    if (existingUserName) throw new ConflictException('User with this userName already exists');
    const doc = await this.userModel.create({
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      userName: normalizedUserName,
      email: normalizedEmail,
      password: createUserDto.password,
      role: createUserDto.role ?? UserRole.User,
      phone: createUserDto.phone,
      gender: createUserDto.gender,
      dob: createUserDto.dob,
    });
    return this.docToUser(doc);
  }

  async findAll(): Promise<User[]> {
    const docs = await this.userModel.find().exec();
    return docs.map((d) => this.docToUser(d));
  }

  async findOne(id: string): Promise<User> {
    const doc = await this.userModel.findById(id).exec();
    if (!doc) throw new NotFoundException(`User #${id} not found`);
    return this.docToUser(doc);
  }

  toSafeUser(user: User): Omit<User, 'password'> {
    const { password: _, ...safe } = user;
    return safe;
  }

  async findByEmail(email: string): Promise<User | undefined> {
    const normalized = email.trim().toLowerCase();
    const doc = await this.userModel.findOne({ email: normalized }).select('+password').exec();
    return doc ? this.docToUser(doc) : undefined;
  }

  async findByResetToken(token: string): Promise<User | undefined> {
    const doc = await this.userModel
      .findOne({ resetToken: token, resetTokenExpiry: { $gt: new Date() } })
      .exec();
    return doc ? this.docToUser(doc) : undefined;
  }

  async update(
    id: string,
    update: UpdateUserDto & { resetToken?: string | null; resetTokenExpiry?: Date | null },
  ): Promise<User> {
    const doc = await this.userModel.findById(id).exec();
    if (!doc) throw new NotFoundException(`User #${id} not found`);
    if (update.email !== undefined) {
      const normalized = update.email.trim().toLowerCase();
      if (normalized !== doc.email) {
        const existing = await this.userModel.findOne({ email: normalized }).exec();
        if (existing) throw new ConflictException('User with this email already exists');
      }
      doc.email = normalized;
    }
    if (update.userName !== undefined) {
      const normalized = update.userName.trim().toLowerCase();
      if (normalized !== doc.userName) {
        const existing = await this.userModel.findOne({ userName: normalized }).exec();
        if (existing) throw new ConflictException('User with this userName already exists');
      }
      doc.userName = normalized;
    }
    if (update.firstName !== undefined) doc.firstName = update.firstName;
    if (update.lastName !== undefined) doc.lastName = update.lastName;
    if (update.role !== undefined) doc.role = update.role;
    if (update.password !== undefined) doc.password = update.password;
    if (update.phone !== undefined) doc.phone = update.phone;
    if (update.gender !== undefined) doc.gender = update.gender;
    if (update.dob !== undefined) doc.dob = update.dob;
    if (update.resetToken !== undefined) doc.resetToken = update.resetToken ?? undefined;
    if (update.resetTokenExpiry !== undefined) doc.resetTokenExpiry = update.resetTokenExpiry ?? undefined;
    await doc.save();
    return this.docToUser(doc);
  }

  async remove(id: string): Promise<void> {
    const result = await this.userModel.findByIdAndDelete(id).exec();
    if (!result) throw new NotFoundException(`User #${id} not found`);
  }
}
