import { Router } from "express";
// import clientAuthRoutes from "./modules/clients/client-auth.routes.js";
import ClientRouter from "./modules/clients/client.routes.js";

const routes = Router();
routes.use("/client", ClientRouter);

export default routes;
