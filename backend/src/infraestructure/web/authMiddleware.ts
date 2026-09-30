import { Request, Response, NextFunction } from "express";
import { JwtTokenAdapter } from "../adapter/JwtTokenAdapter";

const tokenAdapter = new JwtTokenAdapter();

export function authenticateToken(req: Request, res: Response, next: NextFunction): void {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    if (!token) {
        res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Token requerido" } });
        return;
    }
    try {
        req.user = tokenAdapter.verify(token);
        next();
    } catch {
        res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Token inválido o expirado" } });
    }
}
