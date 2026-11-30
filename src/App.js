import Login from "./components/Login";
import { AuthProvider, RequireAuth } from "./context/AuthContext";
import { Routes, Route } from "react-router-dom";
import Dashboard from "./routes/Dashboard";
import { ChakraProvider } from "@chakra-ui/react";
import theme from "./theme";
import CarCreate from "./routes/CarCreate";
import FrontControl from "./routes/FrontControl";
import Visitors from "./routes/Visitors";
import ListVehicles from "./routes/ListVehicles";
import Report from "./routes/Report";
import Users from "./routes/Users";
import ChangePassword from "./routes/ChangePassword";
import { PersonFormPage, PersonListPage } from "./routes/PersonPages";
import VehicleReport from "./routes/VehicleReport";
import ScheduleVisitor from "./routes/ScheduleVisitor"; // Nova importação
import ScheduledVisitors from "./routes/ScheduledVisitors"; // Nova importação
import ManageScheduledVisitors from "./routes/ManageScheduledVisitors";
import { PessoasNaoAutorizadas } from "./routes/PessoasNaoAutorizadas";
import Settings from "./routes/Settings";

const App = () => {
  return (
    <ChakraProvider theme={theme}>
      <AuthProvider>
        <Routes>
          {/* TODOS - OK */}
          <Route
            path="/"
            element={
              <RequireAuth>
                <Dashboard />
              </RequireAuth>
            }
          />
          {/* TODOS - OK */}
          <Route
            path="/mudarSenha"
            element={
              <RequireAuth>
                <ChangePassword />
              </RequireAuth>
            }
          />
          {/* S2 - OK */}
          <Route
            path="/veiculos"
            element={
              <RequireAuth>
                <CarCreate />
              </RequireAuth>
            }
          />
          {/* S2 - OK */}
          <Route
            path="/veiculos/:id"
            element={
              <RequireAuth>
                <CarCreate />
              </RequireAuth>
            }
          />
          {/* GUARDA - OK */}
          <Route
            path="/guarda"
            element={
              <RequireAuth>
                <FrontControl />
              </RequireAuth>
            }
          />
          {/* S2 - OK */}
          <Route
            path="/lista-veiculos"
            element={
              <RequireAuth>
                <ListVehicles />
              </RequireAuth>
            }
          />
          {/* GUARDA - OK */}
          <Route
            path="/visitante"
            element={
              <RequireAuth>
                <Visitors />
              </RequireAuth>
            }
          />
          {/* S2 - SCMT - OK */}
          <Route
            path="/relatorio"
            element={
              <RequireAuth>
                <Report />
              </RequireAuth>
            }
          />
          {/* S2 - OK */}
          <Route
            path="/usuarios"
            element={
              <RequireAuth>
                <Users />
              </RequireAuth>
            }
          />
          {/* S2 - OK */}
          <Route
            path="/permissionarios"
            element={
              <RequireAuth>
                <PersonFormPage kind="permissionario" />
              </RequireAuth>
            }
          />
          {/* S2 - OK */}
          <Route
            path="/lista-permissionarios"
            element={
              <RequireAuth>
                <PersonListPage kind="permissionario" />
              </RequireAuth>
            }
          />
          {/* S2 - NOVA ROTA */}
          <Route
            path="/agendar-visitante"
            element={
              <RequireAuth>
                <ScheduleVisitor />
              </RequireAuth>
            }
          />
          {/* Nova rota para agendamentos */}
          <Route
            path="/agendamentos"
            element={
              <RequireAuth>
                <ScheduledVisitors />
              </RequireAuth>
            }
          />
          <Route
            path="/agendamentos/gerenciar"
            element={
              <RequireAuth>
                <ManageScheduledVisitors />
              </RequireAuth>
            }
          />
          <Route
            path="/permissionarios/:id"
            element={
              <RequireAuth>
                <PersonFormPage kind="permissionario" />
              </RequireAuth>
            }
          />
          {/* S2 */}
          <Route
            path="/militares"
            element={
              <RequireAuth>
                <PersonFormPage kind="militar" />
              </RequireAuth>
            }
          />
          <Route
            path="/militares/:id"
            element={
              <RequireAuth>
                <PersonFormPage kind="militar" />
              </RequireAuth>
            }
          />
          <Route
            path="/lista-militares"
            element={
              <RequireAuth>
                <PersonListPage kind="militar" />
              </RequireAuth>
            }
          />
          {/* S2 - SCMT */}
          <Route
            path="/relatorio-veiculos"
            element={
              <RequireAuth>
                <VehicleReport />
              </RequireAuth>
            }
          />
          <Route path="/login" element={<Login />} />
          <Route
            path="/pessoas-nao-autorizadas"
            element={
              <RequireAuth>
                <PessoasNaoAutorizadas />
              </RequireAuth>
            }
          />
          {/* S2 - OK */}
          <Route
            path="/configuracoes"
            element={
              <RequireAuth>
                <Settings />
              </RequireAuth>
            }
          />
        </Routes>
      </AuthProvider>
    </ChakraProvider>
  );
};

export default App;
