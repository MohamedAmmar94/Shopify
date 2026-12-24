import { Router } from "express";
// import clientAuthRoutes from "./modules/clients/client-auth.routes.js";
import ClientRouter from "./modules/clients/client.routes.js";
import AdminRouter from "./modules/admins/auth/admin-auth.routes.js";
import categoryAdminRoutes from "./modules/categories/category-admin.routes.js";
import productAdminRoutes from "./modules/products/product-admin.rourtes.js";
const routes = Router();
routes.use("/client", ClientRouter);
routes.use("/auth/admin", AdminRouter);
routes.use("/admin/categories", categoryAdminRoutes);
routes.use("/admin/products", productAdminRoutes);

export default routes;
