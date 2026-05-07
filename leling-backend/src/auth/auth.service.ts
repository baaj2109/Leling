import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { FIRESTORE, FirestoreClient } from '../firebase/firestore.token';
import { PublicUser, User } from '../common/types';

interface SignupInput {
  email: string;
  password: string;
  name: string;
  age?: number;
  phone?: string;
  familyContact?: string;
}

interface LoginInput {
  email: string;
  password: string;
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(FIRESTORE) private readonly db: FirestoreClient,
    private readonly jwt: JwtService,
  ) {}

  private get users() {
    return this.db.collection('users');
  }

  async signup(input: SignupInput): Promise<{ user: PublicUser; token: string }> {
    if (!input.email || !input.password || !input.name) {
      throw new BadRequestException('email, password, name are required');
    }
    if (input.password.length < 6) {
      throw new BadRequestException('password must be at least 6 characters');
    }
    const email = input.email.trim().toLowerCase();
    const existing = await this.users.where('email', '==', email).limit(1).get();
    if (!existing.empty) {
      throw new ConflictException('email already registered');
    }
    const id = `user-${Date.now()}`;
    const passwordHash = await bcrypt.hash(input.password, 10);
    const user: User = {
      id,
      email,
      passwordHash,
      name: input.name,
      age: input.age ?? 65,
      phone: input.phone ?? '',
      tier: 'basic',
      walletBalance: 0,
      yearlyFeeExpiresAt: nextYearISO(),
      familyContact: input.familyContact ?? '',
    };
    await this.users.doc(id).set(user);
    return { user: stripPassword(user), token: this.signToken(user) };
  }

  async login({ email, password }: LoginInput): Promise<{ user: PublicUser; token: string }> {
    const snap = await this.users
      .where('email', '==', email.trim().toLowerCase())
      .limit(1)
      .get();
    if (snap.empty) throw new UnauthorizedException('invalid credentials');
    const user = snap.docs[0].data() as User;
    if (!user.passwordHash) throw new UnauthorizedException('invalid credentials');
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('invalid credentials');
    return { user: stripPassword(user), token: this.signToken(user) };
  }

  async findById(id: string): Promise<PublicUser | null> {
    const doc = await this.users.doc(id).get();
    if (!doc.exists) return null;
    return stripPassword(doc.data() as User);
  }

  private signToken(user: User): string {
    return this.jwt.sign({ sub: user.id, email: user.email });
  }
}

function stripPassword(u: User): PublicUser {
  // Avoid `delete` so the original Firestore-snapshot data isn't mutated.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...rest } = u;
  return rest;
}

function nextYearISO(): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() + 1);
  return d.toISOString().slice(0, 10);
}
