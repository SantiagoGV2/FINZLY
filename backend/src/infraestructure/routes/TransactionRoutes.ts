import { request, response, Router } from "express";
import { TransactionAdapter } from "../adapter/TransactionAdapter";
import { TransactionApplication } from "../../application/TransactionApplication";
import { TransactionController } from "../controller/TransactionController";

const router = Router();

const transactionAdapter = new TransactionAdapter();
const transactionApp = new TransactionApplication(transactionAdapter);
const transactionController = new TransactionController(transactionApp);

router.post("/transactions", async (request, response) =>{
    try {
        await transactionController.registerTransaction(request, response);
    } catch (error) {
        console.error("Error en transaccion:", error);
        response.status(400).json({message: "Error al crear la transaccion"});
    }
});

router.put("/transactions/:id", async (request, response) =>{
    try {
        await transactionController.updateTransaction(request, response);
    } catch (error) {
        console.error("Error al actualizar la transaccion:", error);
        response.status(400).json({message: "Error al actualizar la transaccion"});
    }
});

router.delete("/transactions/:id", async (request, response) =>{
    try {
        await transactionController.deleteTransaction(request, response);
    } catch (error) {
        console.error("Error al eliminar la transaccion:", error);
        response.status(400).json({message: "Error al eliminar la transaccion"});
    }
});

router.get("/transactions", async (request, response) =>{
    try {
        await transactionController.getAllTransactions(request, response);
    } catch (error) {
        console.error("Error en transacciones:", error);
        response.status(400).json({message: "Error al obtener las transacciones"});
    }
});

router.get("/transactions/:id", async (request, response) =>{
    try {
        await transactionController.getTransactionById(request, response);
    } catch (error) {
        console.error("Error en buscar la transaccion:", error);
        response.status(400).json({message: "Error al obtener la transaccion"});
    }
});

router.get("/transactions/user/:userId", async (request, response) =>{
    try {
        await transactionController.getTransactionsByUserId(request, response);
    } catch (error) {
        console.error("Error en buscar las transacciones por usuario:", error);
        response.status(400).json({message: "Error al obtener las transacciones"});
    }
});

export default router;