import jwt from "jsonwebtoken";
import { TokenPayload, TokenPort } from "../../domain/TokenPort";

export class JwtTokenAdapter implements TokenPort {
    private readonly secret: string;

    constructor() {
        const secret = process.env.JWT_SECRET;
        if (!secret) throw new Error("JWT_SECRET no definida en variables de entorno");
        this.secret = secret;
    }

    generate(payload: TokenPayload): string {
        return jwt.sign(payload, this.secret, { expiresIn: "1h" });
    }

    verify(token: string): TokenPayload {
        return jwt.verify(token, this.secret, { algorithms: ["HS256"] }) as TokenPayload;
    }
}
