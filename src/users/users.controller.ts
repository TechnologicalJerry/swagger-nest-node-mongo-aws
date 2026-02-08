import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  ForbiddenException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from './roles.enum';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.Admin)
  async create(@Body() createUserDto: CreateUserDto) {
    const user = await this.usersService.create(createUserDto);
    return this.usersService.toSafeUser(user);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.Admin, UserRole.Supervisor)
  async findAll() {
    const users = await this.usersService.findAll();
    return users.map((u) => this.usersService.toSafeUser(u));
  }

  @Get('profile')
  async getProfile(@Request() req: { user: { id: string } }) {
    const user = await this.usersService.findOne(req.user.id);
    return this.usersService.toSafeUser(user);
  }

  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @Request() req: { user: { id: string; role: UserRole } },
  ) {
    if (req.user.role === UserRole.User && req.user.id !== id) {
      throw new ForbiddenException('You can only view your own data');
    }
    const user = await this.usersService.findOne(id);
    return this.usersService.toSafeUser(user);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @Request() req: { user: { id: string; role: UserRole } },
  ) {
    if (req.user.role === UserRole.User) {
      if (req.user.id !== id) {
        throw new ForbiddenException('You can only update your own profile');
      }
      const { role: _role, ...profileUpdate } = updateUserDto;
      const user = await this.usersService.update(id, profileUpdate);
      return this.usersService.toSafeUser(user);
    }
    if (req.user.role === UserRole.Supervisor) {
      const target = await this.usersService.findOne(id);
      if (target.role === UserRole.Admin) {
        throw new ForbiddenException('Supervisors cannot edit admin users');
      }
    }
    const user = await this.usersService.update(id, updateUserDto);
    return this.usersService.toSafeUser(user);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.Admin)
  async remove(@Param('id') id: string) {
    await this.usersService.remove(id);
  }
}
