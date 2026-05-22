import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleRoute from "./components/RoleRoute";
import DashboardLayout from "./layouts/DashboardLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Vehicles from "./pages/Vehicles";
import VehicleCheckIn from "./pages/VehicleCheckIn";
import VehicleCheckOut from "./pages/VehicleCheckOut";
import ActiveParking from "./pages/ActiveParking";
import Visitors from "./pages/Visitors";
import PriceRules from "./pages/PriceRules";
import Payments from "./pages/Payments";
import Reports from "./pages/Reports";
import Users from "./pages/Users";
import ParkingRegulations from "./pages/ParkingRegulations";

const App = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/parking/check-in" element={<VehicleCheckIn />} />
          <Route path="/parking/check-out" element={<VehicleCheckOut />} />
          <Route path="/parking/active" element={<ActiveParking />} />
          <Route path="/parking/regulations" element={<ParkingRegulations />} />
          <Route path="/visitors" element={<Visitors />} />
          <Route element={<RoleRoute roles={["Admin"]} />}>
            <Route path="/vehicles" element={<Vehicles />} />
            <Route path="/price-rules" element={<PriceRules />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/users" element={<Users />} />
          </Route>
        </Route>
      </Route>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default App;
