import { Route, Routes } from 'react-router-dom'
import MainLayout from './components/layout/MainLayout'
import CreateVenue from './pages/CreateVenue'
import EditVenue from './pages/EditVenue'
import Home from './pages/Home'
import Login from './pages/Login'
import MyBookings from './pages/MyBookings'
import MyVenues from './pages/MyVenues'
import NotFound from './pages/NotFound'
import Profile from './pages/Profile'
import Register from './pages/Register'
import VenueBookings from './pages/VenueBookings'
import VenueDetails from './pages/VenueDetails'
import { AuthProvider } from './context/AuthContext'

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="venues/:id" element={<VenueDetails />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="bookings" element={<MyBookings />} />
          <Route path="profile" element={<Profile />} />
          <Route path="manager/venues" element={<MyVenues />} />
          <Route path="manager/venues/new" element={<CreateVenue />} />
          <Route path="manager/venues/:id/edit" element={<EditVenue />} />
          <Route
            path="manager/venues/:id/bookings"
            element={<VenueBookings />}
          />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </AuthProvider>
  )
}

export default App
