import axiosClient, { unwrap } from "./axiosClient";

const vehicleApi = {
  getAll: (params) => axiosClient.get("/vehicles", { params }).then(unwrap),
  getById: (id) => axiosClient.get(`/vehicles/${id}`).then(unwrap),
  create: (payload) => axiosClient.post("/vehicles", payload).then(unwrap),
  update: (id, payload) => axiosClient.put(`/vehicles/${id}`, payload).then(unwrap),
  remove: (id) => axiosClient.delete(`/vehicles/${id}`).then(unwrap),
};

export default vehicleApi;
