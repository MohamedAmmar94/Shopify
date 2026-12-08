export const buildMeta = ({ total, page, limit }) => {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
};

export const parseSort = (
  sort,
  allowed = [],
  fallback = [["createdAt", "DESC"]],
) => {
  if (!sort) return fallback;
  const order = [];
  for (const part of sort.split(",")) {
    const desc = part.startsWith("-");
    const field = desc ? part.slice(1) : part;
    if (allowed.includes(field)) order.push([field, desc ? "DESC" : "ASC"]);
  }
  return order.length ? order : fallback;
};

export const escapeLike = (text) => text.replace(/[\\%_]/g, "\\$&");

export async function paginate(
  Model,
  {
    where,
    include,
    page = 1,
    limit = 20,
    sort,
    allowedSort = [],
    defaultOrder,
  } = {},
) {
  const order = [...parseSort(sort, allowedSort, defaultOrder), ["id", "ASC"]];

  const [items, total] = await Promise.all([
    Model.findAll({ where, include, order, limit, offset: (page - 1) * limit }),
    Model.count({ where }),
  ]);
  return { items, meta: buildMeta({ total, page, limit }) };
}
