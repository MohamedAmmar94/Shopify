import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./App.css";
import { HomePage } from "./pages/home/HomePage.jsx";
import { LoginPage } from "./pages/auth/LoginPage.jsx";
import { RegisterPage } from "./pages/auth/RegisterPage.jsx";
// import AdminPage from "./admin/AdminPage.jsx";
import { ADMIN_BASE_PATH } from "./admin/config.js";
import { lazy, Suspense } from "react";

const AdminApp = lazy(() => import("./admin/AdminPage.jsx"));
function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />}></Route>
          {/* <Route path={`${ADMIN_BASE_PATH}/*`} element={<AdminPage />}></Route> */}
          <Route
            path={`${ADMIN_BASE_PATH}/*`}
            element={
              <Suspense fallback={<div>Loading...</div>}>
                <AdminApp />
              </Suspense>
            }
          />

          <Route path="/login" element={<LoginPage />}></Route>
          <Route path="/register" element={<RegisterPage />}></Route>
          {/* <HomePage></HomePage> */}
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
