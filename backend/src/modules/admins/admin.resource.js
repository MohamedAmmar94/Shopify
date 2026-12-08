import { defineResource } from "../../common/utils/resource.js";
import { urlFor } from "../../common/storage/storage.service.js";

export const AdminResource = defineResource((admin) => ({
  id: admin.uuid,
  firstName: admin.firstName,
  lastName: admin.lastName,
  fullName: `${admin.firstName} ${admin.lastName}`,
  email: admin.email,
  avatar: urlFor(admin.avatar),
}));
