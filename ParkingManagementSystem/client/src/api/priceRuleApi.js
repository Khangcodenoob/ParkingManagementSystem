import axiosClient, { unwrap } from "./axiosClient";

const priceRuleApi = {
  getAll: (params) => axiosClient.get("/price-rules", { params }).then(unwrap),
  create: (payload) => axiosClient.post("/price-rules", payload).then(unwrap),
  update: (id, payload) => axiosClient.put(`/price-rules/${id}`, payload).then(unwrap),
  remove: (id) => axiosClient.delete(`/price-rules/${id}`).then(unwrap),
};

export default priceRuleApi;
