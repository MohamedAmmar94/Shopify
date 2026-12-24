import { http } from "../api/http.js";

const PATHS = {
  categories: "/admin/categories",
  products: "/admin/products",
};

const pathOf = (resource) => {
  const path = PATHS[resource];
  if (!path) throw new Error(`Unknown resource "${resource}"`);
  // console.log(path);
  return path;
};

const MAX_LIMIT = 100;

const toQuery = ({ pagination, sort, filter }) => ({
  page: pagination?.page,
  limit: pagination ? Math.min(pagination.perPage, MAX_LIMIT) : undefined,
  sort:
    sort?.field && sort.field !== "id"
      ? `${sort.order === "DESC" ? "-" : ""}${sort.field}`
      : undefined,
  ...filter,
});
//same لتحويل القيم ل string والمقارنه بينهم
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

const changedFields = (data, previous = {}) =>
  Object.fromEntries(
    //Object.fromEntries تحويل الArray ل object
    // Object.entries(data) =>   تحويل ال obj to array key:value
    Object.entries(data).filter(([key, value]) => !same(value, previous[key])),
  );

const toFormData = ({ images = [], ...fields }) => {
  const formData = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined) formData.append(key, value);
  });
  if (images !== undefined) {
    const list = images ?? [];
    list
      .filter((img) => img.rawFile)
      .forEach((img) => formData.append("images", img.rawFile));

    // const keep = list.filter((img) => !img.rawFile).map((img) => img.uuid);
    // formData.append("keepImages", JSON.stringify(keep));
    // images.forEach(({ rawFile }) => formData.append("images", rawFile));
  }
  return formData;
};

const normalize = (record) => ({
  ...record,
  ...(record.images && {
    images: record.images.map((img) => ({
      ...img,
      src: img.url,
      title: img.alt,
    })),
  }),
});
const getOne = async (resource, { id }) => {
  return {
    data: normalize((await http.get(`${pathOf(resource)}/${id}`)).data),
  };
};
export const dataProvider = {
  getOne,

  async getList(resource, params) {
    const body = await http.get(pathOf(resource), toQuery(params));
    return {
      data: body.data.map((record) => normalize(record)),
      total: body.meta.total,
    };
  },

  async getMany(resource, { ids }) {
    const results = await Promise.allSettled(
      //معناها نفذ كل دول بالتوازى
      ids.map((id) => getOne(resource, { id })),
    );
    return {
      data: results
        .filter((r) => r.status === "fulfilled")
        .map((r) => normalize(r.value.data)),
    };
  },

  async create(resource, { data }) {
    const body = data.images ? toFormData(data) : data;

    return { data: normalize((await http.post(pathOf(resource), body)).data) };
  },

  async update(resource, { id, data, previousData }) {
    //بنستخرج الحقول اللي اتغيرت فقط
    const patch = changedFields(data, previousData);
    //بنحذف ال id لأن id مش حقل محتاجين نعدله
    delete patch.id;
    if (Object.keys(patch).length === 0) return { data: previousData ?? data };
    let body = patch;
    if ("images" in patch) {
      body = toFormData(patch);
      const keep = (patch.images ?? [])
        .filter((img) => !img.rawFile)
        .map((img) => img.id);
      body.append("keepImages", JSON.stringify(keep));
    }
    return {
      data: normalize(
        (await http.patch(`${pathOf(resource)}/${id}`, body)).data,
      ),
    };
  },

  async delete(resource, { id, previousData }) {
    await http.del(`${pathOf(resource)}/${id}`);
    return { data: previousData ?? { id } };
  },
  async deleteMany(resource, { ids }) {
    await http.del(`${pathOf(resource)}/delete/bulk`, { uuids: ids });
    return { data: [] };
  },
};
