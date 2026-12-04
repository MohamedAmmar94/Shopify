import { defineResource } from "../../common/utils/resource.js";
import { urlFor } from "../../common/storage/storage.service.js";

// الـ id اللي بيطلع بره هو الـ uuid. الـ id الرقمي الداخلي عمره ما بيخرج من السيرفر.
export const ClientResource = defineResource((client) => ({
  id: client.uuid,
  firstName: client.firstName,
  lastName: client.lastName,
  fullName: `${client.firstName} ${client.lastName}`,
  email: client.email,
  phone: client.phone,
  avatar: urlFor(client.avatar),
  createdAt: client.createdAt,
}));
