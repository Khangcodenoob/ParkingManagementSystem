import axiosClient, { unwrap } from "./axiosClient";

const parkingApi = {
  checkIn: (payload) => axiosClient.post("/parking/check-in", payload).then(unwrap),
  checkOut: (payload) => axiosClient.post("/parking/check-out", payload).then(unwrap),
  getActive: (params) => axiosClient.get("/parking/active", { params }).then(unwrap),
  getHistory: (params) => axiosClient.get("/parking/history", { params }).then(unwrap),
};

export default parkingApi;
