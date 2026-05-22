import axiosClient, { unwrap } from "./axiosClient";

const userApi = {
  getAll: () => axiosClient.get("/users").then(unwrap),
  setActive: (id, isActive) =>
    axiosClient.patch(`/users/${id}/active`, { isActive }).then(unwrap),
};

export default userApi;
