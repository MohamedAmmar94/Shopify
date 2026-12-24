import {
  success,
  created,
  paginated,
} from "../../common/utils/api-response.js";
import { ProductResource } from "./product.resource.js";
import * as service from "./product.service.js";
export async function list(req, res) {
  const products = await service.listForAdmin(req.validated.query);
  return paginated(res, products, ProductResource);
}
export async function show(req, res) {
  return success(
    res,
    ProductResource(await service.show(req.validated.params.uuid)),
  );
}
export async function store(req, res) {
  //   const products = await service.listForAdmin(req.validated.query);
  //   return success(res, await service.StoreForAdmin(req.validated.body));
  // console.log(req.validated.body);
  return created(
    res,
    ProductResource(
      await service.StoreForAdmin({
        ...req.validated.body,
        files: req.files,
      }),
    ),
  );
}
export async function update(req, res) {
  console.log(req.validated.body);
  return success(
    res,
    ProductResource(
      await service.UpdateForAdmin(
        req.validated.params.uuid,
        req.files,
        req.validated.body,
      ),
    ),
  );
}
export async function remove(req, res) {
  return success(res, await service.deleteForAdmin(req.params.uuid));
}
export async function removeBulk(req, res) {
  console.log(req.validated.body.uuids);
  return success(
    res,
    await service.deleteManyForAdmin(req.validated.body.uuids),
  );
}
