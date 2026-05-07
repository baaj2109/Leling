import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/** Use on endpoints that require a logged-in user. */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
