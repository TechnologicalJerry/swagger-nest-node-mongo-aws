import { UserRole } from '../roles.enum';

export class User {
  id: string;
  firstName: string;
  lastName: string;
  userName: string;
  email: string;
  password: string;
  role: UserRole;
  phone?: string;
  gender?: string;
  dob?: string;
  resetToken?: string;
  resetTokenExpiry?: Date;
}
