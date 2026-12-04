export const defineResource = (transform) => {
  const resource = (item, ctx) => (item == null ? null : transform(item, ctx));
  resource.collection = (items = [], ctx) =>
    items.map((item) => resource(item, ctx));
  return resource;
};
