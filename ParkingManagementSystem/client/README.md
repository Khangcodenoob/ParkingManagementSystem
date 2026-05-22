# ParkingManagement.Client

Frontend cho he thong quan ly bai xe, su dung React + Vite + Tailwind CSS.

## Cong nghe

- React
- Vite
- Tailwind CSS
- React Router DOM
- Axios
- JWT auth + Protected Route + Role Route

## Cau hinh moi truong

Tao file `.env` (da co san):

```env
VITE_API_BASE_URL=https://localhost:7000/api
```

Neu backend chay cong khac, cap nhat gia tri tren.

## Chay du an

```bash
npm install
npm run dev
```

## Chay cung backend tren Visual Studio 2022

1. Mo `ParkingManagementSystem.sln` trong Visual Studio 2022.
2. Dat startup project backend la `ParkingManagement.API` (profile `https`).
3. Chay backend bang F5, backend se nghe tai `https://localhost:7000`.
4. Mo terminal tai thu muc `client` va chay:

```bash
npm run dev
```

5. Mo frontend tai `http://localhost:5173`.

Neu backend doi cong, cap nhat lai `VITE_API_BASE_URL` trong `.env`.

### Khong chay duoc giao dien web

1. **Bat buoc co Node.js**: cai Node LTS tren Windows, mo CMD/PowerShell va kiem tra `node -v`, `npm -v`.
2. **Chay dung thu muc**: mo terminal tai `ParkingManagementSystem/client`, roi `npm install` roi `npm run dev`.
3. **Hoac double-click**: file `run-client.bat` o thu muc `ParkingManagementSystem` (cung cap `ParkingManagementSystem.sln`).
4. **Mo dung URL**: terminal se in `Local: http://localhost:5173/` (hoac 5174 neu 5173 bi chiem). Mo bang Chrome/Edge.
5. **Backend phai chay truoc**: API tai `https://localhost:7000` neu `.env` khong doi; neu khong dang nhap duoc, kiem tra backend da F5 chua.
6. **Visual Studio khong tim npm**: them Node vao PATH hoac mo Developer Command Prompt, hoac chi chay frontend bang `run-client.bat`.
7. **Loi `Cannot find module ... client\\node_modules\\npm\\bin\\npm-cli.js`**: thu muc `client/node_modules` bi loai npm cuc bo. Xoa thu muc `client/node_modules`, roi trong `client` chay lai `npm install`. Runner trong solution da duoc sua de goi Vite bang `node` (khong phai npm shim loi).

## Route chinh

- `/login`
- `/dashboard`
- `/vehicles`
- `/parking/check-in`
- `/parking/check-out`
- `/parking/active`
- `/visitors`
- `/price-rules`
- `/payments`
- `/reports`
- `/users`

## Ghi chu

- Admin co toan quyen menu.
- Staff chi thay Dashboard, Check-in, Check-out, Active Parking, Visitors.
- API wrapper nam trong `src/api` de de thay doi endpoint khi backend cap nhat.
