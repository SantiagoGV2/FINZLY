import { Router } from "express";
import rateLimit from "express-rate-limit";
import { UserAdapter } from "../adapter/UserAdapter";
import { BcryptPasswordAdapter } from "../adapter/BcryptPasswordAdapter";
import { JwtTokenAdapter } from "../adapter/JwtTokenAdapter";
import { UserApplication } from "../../application/UserApplication";
import { UserController } from "../controller/UserController";
import { authenticateToken } from "../web/authMiddleware";

const router = Router();

const userAdapter = new UserAdapter();
const passwordAdapter = new BcryptPasswordAdapter();
const tokenAdapter = new JwtTokenAdapter();
const userApp = new UserApplication(userAdapter, passwordAdapter, tokenAdapter);
const userController = new UserController(userApp);

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: { code: "TOO_MANY_REQUESTS", message: "Demasiados intentos. Intenta en 15 minutos." } },
});

router.post("/login", authLimiter, (req, res) => userController.login(req, res));
router.post("/users", authLimiter, (req, res) => userController.registerUser(req, res));
router.get("/users/me", authenticateToken, (req, res) => userController.getUserById(req, res));
router.put("/users/me", authenticateToken, (req, res) => userController.updateUser(req, res));
router.delete("/users/me", authenticateToken, (req, res) => userController.deleteUser(req, res));

export default router;
