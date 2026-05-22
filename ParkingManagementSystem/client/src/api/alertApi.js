import axiosClient, { unwrap } from "./axiosClient";

const alertApi = {
  getOperational: () => axiosClient.get("/alerts/operational").then(unwrap),
};

export default alertApi;
