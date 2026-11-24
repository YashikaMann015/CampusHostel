import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Home from '../pages/Home'
import Login from '../pages/Login'
import Register from '../pages/Register'
import NotFound from '../pages/NotFound'

import ProtectedRoute from './ProtectedRoute'

import StudentLayout from '../layouts/StudentLayout'
import StudentDashboard from '../pages/student/StudentDashboard'
import MyComplaints from '../pages/student/MyComplaints'
import SubmitComplaint from '../pages/student/SubmitComplaint'
import StudentNotifications from '../pages/student/StudentNotifications'

import AdminLayout from '../layouts/AdminLayout'
import AdminDashboard from '../pages/admin/AdminDashboard'
import ManageComplaints from '../pages/admin/ManageComplaints'
import AssignStaff from '../pages/admin/AssignStaff'
import Analytics from '../pages/admin/Analytics'
import StaffPerformance from '../pages/admin/StaffPerformance'

import StaffLayout from '../layouts/StaffLayout'
import StaffDashboard from '../pages/staff/StaffDashboard'
import AssignedComplaints from '../pages/staff/AssignedComplaints'
import StaffNotifications from '../pages/staff/StaffNotifications'

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Student Portal */}
        <Route element={<ProtectedRoute allowedRoles={['STUDENT']} />}>
          <Route path="/student" element={<StudentLayout />}>
            <Route index element={<StudentDashboard />} />
            <Route path="complaints" element={<MyComplaints />} />
            <Route path="submit-complaint" element={<SubmitComplaint />} />
            <Route path="notifications" element={<StudentNotifications />} />
          </Route>
        </Route>

        {/* Staff Portal */}
        <Route element={<ProtectedRoute allowedRoles={['STAFF']} />}>
          <Route path="/staff" element={<StaffLayout />}>
            <Route index element={<StaffDashboard />} />
            <Route path="assignments" element={<AssignedComplaints />} />
            <Route path="notifications" element={<StaffNotifications />} />
          </Route>
        </Route>

        {/* Warden / Admin Portal */}
        <Route element={<ProtectedRoute allowedRoles={['WARDEN', 'ADMIN']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="complaints" element={<ManageComplaints />} />
            <Route path="assign-staff" element={<AssignStaff />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="staff-performance" element={<StaffPerformance />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRoutes
