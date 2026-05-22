import axiosClient, { unwrap } from "./axiosClient";

const authApi = {
  login: (payload) => axiosClient.post("/auth/login", payload).then(unwrap),
  register: (payload) => axiosClient.post("/auth/register", payload).then(unwrap),
};

export default authApi;
