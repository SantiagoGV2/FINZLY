import { Request, Response, NextFunction } from "express";
import { JwtTokenAdapter } from "../adapter/JwtTokenAdapter";
import { TokenPayload } from "../../domain/TokenPort";

export interface AuthRequest extends Request {
    user: TokenPayload;
}

const tokenAdapter = new JwtTokenAdapter();

export function authenticateToken(req: Request, res: Response, next: NextFunction): void {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    if (!token) {
        res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Token requerido" } });
        return;
    }
    try {
        const payload = tokenAdapter.verify(token);
        (req as AuthRequest).user = payload;
        next();
    } catch {
        res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Token inválido o expirado" } });
    }
}
