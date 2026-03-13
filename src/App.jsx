import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Contacts from './pages/Contacts';
import Opportunities from './pages/Opportunities';
import Tasks from './pages/Tasks';
import ContactDetails from './pages/ContactDetails';
import Reports from './pages/Reports';
import Login from './pages/Login';
import CompaniesAdmin from './pages/CompaniesAdmin';
import UsersAdmin from './pages/UsersAdmin';
import AdminReports from './pages/AdminReports';
import Support from './pages/Support';
import Terms from './pages/Terms';

const RequireAuth = ({ children }) => {
  const token = localStorage.getItem('authToken');
  if (!token) return <Navigate to="/login" replace />;
  return children;
};

const RequireRole = ({ roles, children }) => {
  const role = localStorage.getItem('userRole') || 'user';
  if (!roles.includes(role)) return <Navigate to="/" replace />;
  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Rota pública */}
        <Route path="/login" element={<Login />} />

        {/* Rotas protegidas */}
        <Route
          path="/"
          element={
            <RequireAuth>
              <Layout />
            </RequireAuth>
          }
        >
          <Route index element={<Contacts />} />
          <Route path="contacts" element={<Contacts />} />
          <Route path="contacts/:id" element={<ContactDetails />} />
          <Route path="opportunities" element={<Opportunities />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="support" element={<Support />} />
          <Route path="terms" element={<Terms />} /> {/* ✅ Aqui é a nova rota */}

          <Route
            path="reports"
            element={
              <RequireRole roles={["company_admin"]}>
                <Reports />
              </RequireRole>
            }
          />
          <Route
            path="admin/companies"
            element={
              <RequireRole roles={["super_admin"]}>
                <CompaniesAdmin />
              </RequireRole>
            }
          />
          <Route
            path="admin/users"
            element={
              <RequireRole roles={["super_admin", "company_admin"]}>
                <UsersAdmin />
              </RequireRole>
            }
          />
          <Route
            path="admin/reports"
            element={
              <RequireRole roles={["super_admin"]}>
                <AdminReports />
              </RequireRole>
            }
          />
        </Route>
      </Routes>
    </Router>
  );
}


export default App;