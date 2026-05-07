import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Inject,
  NotFoundException,
  Param,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { FIRESTORE, FirestoreClient } from '../firebase/firestore.token';
import { PublicUser, User } from '../common/types';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, AuthedUser } from '../auth/current-user.decorator';

@Controller('users')
export class UsersController {
  constructor(@Inject(FIRESTORE) private readonly db: FirestoreClient) {}

  private get col() {
    return this.db.collection('users');
  }

  /** Authed: returns the currently logged-in member. */
  @UseGuards(JwtAuthGuard)
  @Get('me')
  async me(@CurrentUser() me: AuthedUser): Promise<PublicUser> {
    const doc = await this.col.doc(me.id).get();
    if (!doc.exists) throw new NotFoundException();
    return strip(doc.data() as User);
  }

  /** Authed: members can update their own profile fields. */
  @UseGuards(JwtAuthGuard)
  @Patch('me')
  async updateMe(
    @CurrentUser() me: AuthedUser,
    @Body()
    body: Partial<Pick<User, 'name' | 'phone' | 'familyContact' | 'age'>>,
  ): Promise<PublicUser> {
    const ref = this.col.doc(me.id);
    const cur = await ref.get();
    if (!cur.exists) throw new NotFoundException();
    const next: User = {
      ...(cur.data() as User),
      ...body,
      id: me.id,
    };
    await ref.set(next);
    return strip(next);
  }

  // ---- Admin-side endpoints (no auth gate yet — used by the admin SPA) ----

  @Get()
  async list(): Promise<PublicUser[]> {
    const snap = await this.col.get();
    return snap.docs.map((d) => strip(d.data() as User));
  }

  @Get(':id')
  async byId(@Param('id') id: string): Promise<PublicUser> {
    const doc = await this.col.doc(id).get();
    if (!doc.exists) throw new NotFoundException();
    return strip(doc.data() as User);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() body: Partial<User>,
  ): Promise<PublicUser> {
    if ('passwordHash' in body) {
      throw new ForbiddenException('cannot edit passwordHash via this endpoint');
    }
    const ref = this.col.doc(id);
    const existing = await ref.get();
    if (!existing.exists) throw new NotFoundException();
    const next = { ...(existing.data() as User), ...body, id };
    await ref.set(next);
    return strip(next);
  }
}

function strip(u: User): PublicUser {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...rest } = u;
  return rest;
}
