export const success = (
  res,
  data = null,
  { message = "success", status = 200, meta } = {},
) =>
  res
    .status(status)
    .json({ error: false, message, data, ...(meta && { meta }) });

export const created = (res, data, options = {}) =>
  success(res, data, { status: 201, message: "created", ...options });
