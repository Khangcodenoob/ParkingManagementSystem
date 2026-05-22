import axiosClient, { unwrap } from "./axiosClient";

const visitorApi = {
  checkIn: (payload) => axiosClient.post("/visitors/check-in", payload).then(unwrap),
  checkOut: (payload) => axiosClient.post("/visitors/check-out", payload).then(unwrap),
  getAll: (params) => axiosClient.get("/visitors", { params }).then(unwrap),
  getHistory: (params) => axiosClient.get("/visitors/history", { params }).then(unwrap),
};

export default visitorApi;
