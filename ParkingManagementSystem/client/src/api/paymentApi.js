import axiosClient, { unwrap } from "./axiosClient";

const paymentApi = {
  getList: (params) => axiosClient.get("/payments", { params }).then(unwrap),
};

export default paymentApi;
