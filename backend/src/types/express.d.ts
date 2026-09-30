import { TokenPayload } from "../domain/TokenPort";

declare global {
    namespace Express {
        interface Request {
            user: TokenPayload;
        }
    }
}

export {};
