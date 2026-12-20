// // category controller
// // export const categoryController = {
// import {
//   success,
//   created,
//   paginated,
// } from "../../common/utils/api-response.js";
// import { CategoryResource, toTreeResource } from "./category.resource.js";
// import * as service from "./category.service.js";

// export const list = async (req, res) =>
//   paginated(res, await service.list(req.validated.query), CategoryResource);
// export const adminList = async (req, res) =>
//   paginated(
//     res,
//     await service.list(req.validated.query, { admin: true }),
//     CategoryResource,
//   );

// export const adminShow = async (req, res) =>
//   success(
//     res,
//     CategoryResource(await service.getAny(req.validated.params.uuid)),
//   );
// export const tree = async (_req, res) =>
//   success(res, (await service.tree()).map(toTreeResource));

// export const show = async (req, res) =>
//   success(
//     res,
//     CategoryResource(await service.getPublic(req.validated.params.uuid)),
//   );

// export const create = async (req, res) =>
//   created(res, CategoryResource(await service.create(req.validated.body)));

// export const update = async (req, res) =>
//   success(
//     res,
//     CategoryResource(
//       await service.update(req.validated.params.uuid, req.validated.body),
//     ),
//   );

// export const remove = async (req, res) => {
//   await service.remove(req.validated.params.uuid);
//   return success(res, null, { message: "deleted" });
// };
import {
  success,
  created,
  paginated,
} from "../../common/utils/api-response.js";
import { CategoryResource } from "./category.resource.js";
import * as service from "./category.service.js";

export const list = async (req, res) =>
  paginated(res, await service.list(req.validated.query), CategoryResource);
export const show = async (req, res) =>
  success(res, CategoryResource(await service.get(req.validated.params.uuid)));
export const create = async (req, res) =>
  created(
    res,
    CategoryResource(
      await service.create({
        ...req.validated.body,
        files: req.files,
      }),
    ),
  );

export const update = async (req, res) =>
  success(
    res,
    CategoryResource(
      await service.update(req.validated.params.uuid, req.validated.body),
    ),
  );

export const remove = async (req, res) => {
  await service.remove(req.validated.params.uuid);
  return success(res, null, { message: "deleted" });
};
