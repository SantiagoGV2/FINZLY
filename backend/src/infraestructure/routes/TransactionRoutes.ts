import { Router } from "express";
import { TransactionAdapter } from "../adapter/TransactionAdapter";
import { TransactionApplication } from "../../application/TransactionApplication";
import { TransactionController } from "../controller/TransactionController";
import { authenticateToken } from "../web/authMiddleware";

const router = Router();

const transactionAdapter = new TransactionAdapter();
const transactionApp = new TransactionApplication(transactionAdapter);
const transactionController = new TransactionController(transactionApp);

router.use(authenticateToken);

router.get("/transacciones", (req, res) => transactionController.getTransactions(req, res));
router.get("/transacciones/:id", (req, res) => transactionController.getTransactionById(req, res));
router.post("/transacciones", (req, res) => transactionController.createTransaction(req, res));
router.put("/transacciones/:id", (req, res) => transactionController.updateTransaction(req, res));
router.delete("/transacciones/:id", (req, res) => transactionController.deleteTransaction(req, res));

export default router;
