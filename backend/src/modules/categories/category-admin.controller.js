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
  success(
    res,
    CategoryResource(await service.getAny(req.validated.params.uuid)),
  );
export const create = async (req, res) => {
  return created(
    res,
    CategoryResource(
      await service.create({
        ...req.validated.body,
        files: req.files,
      }),
    ),
  );
};

export const update = async (req, res) => {
  return success(
    res,
    CategoryResource(
      await service.update(
        req.validated.params.uuid,
        req.files,
        req.validated.body,
      ),
    ),
  );
};

export const remove = async (req, res) => {
  await service.remove(req.validated.params.uuid);
  return success(res, null, { message: "deleted" });
};
export const removeMany = async (req, res) => {
  // console.log(req.body.uuids);
  // console.log(req.validated.params);
  await service.removeMany(req.validated.body.uuids);
  return success(res, null, { message: "deleted" });
};
