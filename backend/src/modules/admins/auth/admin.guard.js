import { createAuthenticate } from "../../../common/middlewares/authenticate.js";
import * as adminRepo from "../admin.repository.js";

export const authenticateAdmin = createAuthenticate({
  type: "admin",
  loadAccount: adminRepo.findByUuid,
});
