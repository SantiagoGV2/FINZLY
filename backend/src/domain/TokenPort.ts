export interface TokenPayload {
    usuario_id: number;
    email: string;
}

export interface TokenPort {
    generate(payload: TokenPayload): string;
    verify(token: string): TokenPayload;
}
