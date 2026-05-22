import PageHeader from "../components/PageHeader";

const sections = [
  {
    title: "Phạm vi áp dụng",
    items: [
      "Quy định này áp dụng cho mọi phương tiện vào bãi giữ xe và người sử dụng dịch vụ.",
      "Quản lý bãi có quyền từ chối phục vụ hoặc yêu cầu chủ phương tiện rời bãi khi vi phạm nội dung dưới đây.",
    ],
  },
  {
    title: "Giờ hoạt động",
    items: [
      "Bãi hoạt động theo khung giờ do ban quản lý thông báo tại bãi và trên hệ thống.",
      "Ra vào ngoài giờ quy định (nếu có) chỉ được thực hiện khi được phép và theo hướng dẫn của nhân viên.",
    ],
  },
  {
    title: "Đăng ký xe và vé gửi",
    items: [
      "Phương tiện phải được đăng ký trong hệ thống trước khi vào bãi (trừ trường hợp quy định riêng).",
      "Khi vào bãi, chủ xe xác nhận thông tin biển số và loại xe đúng với đăng ký; nhân viên tạo vé gửi xe (mã vé) làm căn cứ tính phí và ra bãi.",
      "Giữ mã vé hoặc ghi nhớ biển số để đối chiếu khi trả phí và ra bãi.",
    ],
  },
  {
    title: "Phí gửi xe và thanh toán",
    items: [
      "Mức phí theo bảng giá đang áp dụng (theo giờ hoặc theo lượt) được niêm yết trong hệ thống.",
      "Phí có thể thay đổi theo thời điểm; áp dụng mức hiện hành tại thời điểm phát sinh dịch vụ.",
      "Thanh toán khi ra bãi theo hình thức do bãi quy định (tiền mặt, chuyển khoản, v.v.).",
    ],
  },
  {
    title: "Trách nhiệm và an toàn",
    items: [
      "Chủ xe có trách nhiệm khóa xe, tắt máy khi giao phương tiện vào khu vực quy định.",
      "Không để lại tài sản giá trị trên xe; ban quản lý không chịu trách nhiệm về mất mát do chủ quan của chủ xe.",
      "Tuân thủ hướng dẫn của nhân viên, biển báo, tốc độ và nơi đỗ xe được chỉ định.",
    ],
  },
  {
    title: "Vi phạm và xử lý",
    items: [
      "Gây cản trở giao thông trong bãi, đỗ sai quy định hoặc không hợp tác có thể bị nhắc nhở, từ chối tiếp nhận hoặc xử lý theo nội quy chung.",
      "Mọi tranh chấp được ưu tiên giải quyết qua trao đổi với ban quản lý bãi.",
    ],
  },
];

const ParkingRegulations = () => {
  return (
    <div className="page-content max-w-3xl">
      <PageHeader
        title="Quy định bãi giữ xe"
        subtitle="Nội quy áp dụng cho khách hàng và nhân viên vận hành"
      />

      <div className="card space-y-8">
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Các quy định sau nhằm đảm bảo trật tự, an toàn và minh bạch phí dịch vụ.
          Nội dung có thể được ban quản lý cập nhật; phiên bản hiển thị trên hệ thống được coi là hiện hành.
        </p>

        {sections.map((section) => (
          <section key={section.title}>
            <h3 className="mb-3 border-b border-slate-200 pb-2 text-base font-semibold text-slate-800 dark:border-slate-700 dark:text-slate-100">
              {section.title}
            </h3>
            <ul className="list-inside list-disc space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {section.items.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
};

export default ParkingRegulations;
