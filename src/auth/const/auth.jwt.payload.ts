export interface JwtPayload {
  sub: number;
  tokenType: 'access' | 'refresh';
}
