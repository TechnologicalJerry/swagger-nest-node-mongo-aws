import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type SessionDocument = HydratedDocument<SessionModel>;

export enum SessionStatus {
  Active = 'active',
  LoggedOut = 'logged_out',
}

@Schema({ timestamps: true, collection: 'sessions' })
export class SessionModel {
  @Prop({ required: true, index: true })
  userId: string;

  @Prop({ required: true, default: () => new Date() })
  loginAt: Date;

  @Prop()
  logoutAt?: Date;

  @Prop({ type: String, required: true, enum: SessionStatus, default: SessionStatus.Active })
  status: SessionStatus;

  @Prop()
  userAgent?: string;

  @Prop()
  ip?: string;
}

export const SessionSchemaDefinition = SchemaFactory.createForClass(SessionModel);

SessionSchemaDefinition.index({ userId: 1, loginAt: -1 });
SessionSchemaDefinition.index({ status: 1 });
