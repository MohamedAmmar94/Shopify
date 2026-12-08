import { z } from "zod";
import { uuidParams } from "../../common/utils/zod.js";

const mediaParams = uuidParams.extend({ mediaUuid: z.uuidv7() });

export const ownerParamsSchema = { params: uuidParams };
export const mediaParamsSchema = { params: mediaParams };

export const reorderSchema = {
  params: uuidParams,
  body: z.object({ order: z.array(z.uuidv7()).min(1).max(50) }),
};

export const updateAltSchema = {
  params: mediaParams,
  body: z.object({ alt: z.string().trim().max(255).nullable() }),
};
