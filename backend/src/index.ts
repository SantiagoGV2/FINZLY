import "dotenv/config";
import app from "./infraestructure/web/app";
import { ServerBootstrap } from "./infraestructure/bootstrap/server-bootstrap";
import { connectDB } from "./infraestructure/config/con_data_base";

const server = new ServerBootstrap(app);

(async () => {
    try {
        await connectDB();
        await server.init();
    } catch (error) {
        console.error("Error starting server:", error);
        process.exit(1);
    }
})();
