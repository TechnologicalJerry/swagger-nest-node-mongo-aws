import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  SessionDocument,
  SessionModel,
  SessionStatus,
} from './schemas/session.schema';

export interface SessionRecord {
  id: string;
  userId: string;
  loginAt: Date;
  logoutAt?: Date;
  status: SessionStatus;
  userAgent?: string;
  ip?: string;
}

interface CreateSessionInput {
  userId: string;
  userAgent?: string;
  ip?: string;
}

@Injectable()
export class SessionsService {
  constructor(
    @InjectModel(SessionModel.name)
    private sessionModel: Model<SessionDocument>,
  ) {}

  private docToSession(doc: SessionDocument): SessionRecord {
    const obj = doc.toObject();
    const { _id, __v, ...rest } = obj as unknown as {
      _id: unknown;
      __v?: number;
      [k: string]: unknown;
    };
    return { id: String(_id), ...rest } as SessionRecord;
  }

  async create(input: CreateSessionInput): Promise<SessionRecord> {
    const doc = await this.sessionModel.create({
      userId: input.userId,
      loginAt: new Date(),
      status: SessionStatus.Active,
      userAgent: input.userAgent,
      ip: input.ip,
    });
    return this.docToSession(doc);
  }

  async findById(id: string): Promise<SessionRecord | undefined> {
    const doc = await this.sessionModel.findById(id).exec();
    return doc ? this.docToSession(doc) : undefined;
  }

  async markLoggedOut(sessionId: string): Promise<SessionRecord> {
    const doc = await this.sessionModel
      .findByIdAndUpdate(
        sessionId,
        { logoutAt: new Date(), status: SessionStatus.LoggedOut },
        { new: true },
      )
      .exec();
    if (!doc) throw new NotFoundException(`Session #${sessionId} not found`);
    return this.docToSession(doc);
  }

  async findByUserId(
    userId: string,
    options?: { limit?: number; activeOnly?: boolean },
  ): Promise<SessionRecord[]> {
    const query = this.sessionModel.find({ userId }).sort({ loginAt: -1 });
    if (options?.activeOnly) query.where('status').equals(SessionStatus.Active);
    if (options?.limit) query.limit(options.limit);
    const docs = await query.exec();
    return docs.map((d) => this.docToSession(d));
  }
}
