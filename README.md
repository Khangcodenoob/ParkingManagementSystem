# ParkingManagementSystem

Hệ thống quản lý bãi đỗ xe sử dụng .NET 8, tổ chức theo mô hình Clean Architecture.

## 1) Cấu trúc solution hiện tại

Thư mục làm việc chính:

```text
ParkingManagementSystem/
├── README.md
└── ParkingManagementSystem/
    ├── ParkingManagementSystem.sln
    ├── ParkingManagementSystem.csproj
    ├── Program.cs
    ├── appsettings.json
    ├── appsettings.Development.json
    ├── Controllers/
    └── src/
        ├── ParkingManagement.API/
        ├── ParkingManagement.Application/
        ├── ParkingManagement.Domain/
        └── ParkingManagement.Infrastructure/
```

Giải thích nhanh các project trong `src`:

- `ParkingManagement.API`: Tầng trình bày (Web API), cấu hình middleware, auth, swagger, cors, controller.
- `ParkingManagement.Application`: Tầng nghiệp vụ ứng dụng, DTO, interface service, mapping.
- `ParkingManagement.Domain`: Tầng domain lõi, entity, enum, abstraction repository/unit of work.
- `ParkingManagement.Infrastructure`: Tầng hạ tầng, EF Core `DbContext`, repository, unit of work, service kỹ thuật (JWT, ...).

Lưu ý:

- Solution chính là: `ParkingManagementSystem/ParkingManagementSystem.sln`.
- Solution này hiện chứa cả project gốc `ParkingManagementSystem` và 4 project trong `src`.

## 2) Yêu cầu môi trường

- .NET SDK 8.0+
- SQL Server (hoặc LocalDB nếu bạn dùng chuỗi kết nối mặc định)
- (Khuyến nghị) EF Core CLI:

```bash
dotnet tool install --global dotnet-ef
```

Nếu đã cài trước đó:

```bash
dotnet tool update --global dotnet-ef
```

## 3) Cách mở và build solution

Từ thư mục `ParkingManagementSystem/ParkingManagementSystem`:

```bash
dotnet build ParkingManagementSystem.sln
```

## 4) Cấu hình appsettings

Chỉnh file:

- `ParkingManagementSystem/src/ParkingManagement.API/appsettings.json`

Các mục cần kiểm tra:

- `ConnectionStrings:DefaultConnection`
- `JwtSettings:SecretKey`
- `JwtSettings:Issuer`
- `JwtSettings:Audience`
- `JwtSettings:ExpiryHours`

Ví dụ chuỗi kết nối SQL Server:

```json
"ConnectionStrings": {
  "DefaultConnection": "Server=.;Database=ParkingManagementDB;Trusted_Connection=True;TrustServerCertificate=True"
}
```

## 5) Chạy migration và cập nhật database

Đứng tại thư mục `ParkingManagementSystem/ParkingManagementSystem`, chạy:

```bash
dotnet ef migrations add InitialCreate --project src/ParkingManagement.Infrastructure --startup-project src/ParkingManagement.API
dotnet ef database update --project src/ParkingManagement.Infrastructure --startup-project src/ParkingManagement.API
```

Nếu trong project đã có migration sẵn, bạn có thể bỏ qua lệnh `add` và chỉ chạy `database update`.

## 6) Chạy API

Từ thư mục `ParkingManagementSystem/ParkingManagementSystem`:

```bash
dotnet run --project src/ParkingManagement.API
```

Sau khi chạy:

- Swagger UI thường có tại: `https://localhost:<port>/` hoặc `/swagger`
- Port thực tế xem trong output khi chạy hoặc `Properties/launchSettings.json` của API project.

## 7) Chạy backend + frontend bằng 1 lần bấm trong Visual Studio 2022

Solution đã có thêm project `tools/ParkingManagement.Client.Runner`.

Thiết lập một lần:

1. Mở `ParkingManagementSystem.sln`.
2. Chuột phải solution `ParkingManagementSystem.sln` -> `Set Startup Projects...`.
3. Chọn `Multiple startup projects`.
4. Đặt `Action = Start` cho:
   - `ParkingManagement.API`
   - `ParkingManagement.Client.Runner`
5. Bấm `OK` và lưu solution.

Từ lần sau chỉ cần bấm `F5`:

- `ParkingManagement.API` sẽ chạy backend.
- `ParkingManagement.Client.Runner` sẽ tự chạy Vite bằng `node` (tránh lỗi `npm` trong `node_modules` trên Windows). Cần đã chạy `npm install` trong thư mục `client` ít nhất một lần.

Lưu ý:

- Frontend đọc API base URL từ `client/.env`.
- Nếu backend đổi port, cập nhật `VITE_API_BASE_URL` cho đúng.

## 8) Quan hệ tham chiếu project

- `ParkingManagement.API` tham chiếu:
  - `ParkingManagement.Application`
  - `ParkingManagement.Infrastructure`
- `ParkingManagement.Application` tham chiếu:
  - `ParkingManagement.Domain`
- `ParkingManagement.Infrastructure` tham chiếu:
  - `ParkingManagement.Application`
  - `ParkingManagement.Domain`

## 9) Lệnh hữu ích

Build toàn bộ:

```bash
dotnet build ParkingManagementSystem.sln
```

Chạy test (nếu thêm test project sau này):

```bash
dotnet test ParkingManagementSystem.sln
```

