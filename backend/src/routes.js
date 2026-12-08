import { Router } from "express";
// import clientAuthRoutes from "./modules/clients/client-auth.routes.js";
import ClientRouter from "./modules/clients/client.routes.js";
import AdminRouter from "./modules/admins/auth/admin-auth.routes.js";
// import categoryRoutes from "./modules/categories/category.routes.js";
const routes = Router();
routes.use("/client", ClientRouter);
routes.use("/auth/admin", AdminRouter);
// routes.use("/categories", categoryRoutes);

export default routes;
