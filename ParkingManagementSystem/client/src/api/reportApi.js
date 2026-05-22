import axiosClient, { unwrap } from "./axiosClient";

const reportApi = {
  getDashboard: () => axiosClient.get("/reports/dashboard").then(unwrap),
  getRevenue: (params) => axiosClient.get("/reports/revenue", { params }).then(unwrap),
  getVehicles: (params) => axiosClient.get("/reports/vehicles", { params }).then(unwrap),
  getVisitors: (params) => axiosClient.get("/reports/visitors", { params }).then(unwrap),
};

/**
 * Admin: download Excel for current report tab (uses same date range as filters when set).
 */
export async function downloadReportExcel({ tab, from, to }) {
  const res = await axiosClient.get("/reports/export/excel", {
    params: { tab, from, to },
    responseType: "blob",
  });
  const dispo = res.headers["content-disposition"];
  let name = `bao_cao_${tab || "revenue"}.xlsx`;
  if (typeof dispo === "string" && dispo.includes("filename=")) {
    const star = /filename\*=UTF-8''([^;]+)/i.exec(dispo);
    const plain = /filename="?([^";\n]+)"?/i.exec(dispo);
    if (star) name = decodeURIComponent(star[1].trim());
    else if (plain) name = plain[1].trim();
  }
  const blob = new Blob([res.data], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default reportApi;
