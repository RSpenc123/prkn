
import './App.css';
import {Route, Routes} from "react-router-dom";
import { Landing } from './Pages/Landing';
import Carousel from './Pages/Carousel';
import Mobile from './Pages/Mobile';
import { BookingProvider } from './context/BookingContext';
import { AuthProvider } from './context/AuthContext';
import SpotsList from './Pages/Booking/SpotsList';
import NearbySpots from './Pages/NearbySpots';
import SpotDetail from './Pages/Booking/SpotDetail';
import Auth from './Pages/Booking/Auth';
import VerifyCode from './Pages/Booking/VerifyCode';
import Profile from './Pages/Booking/Profile';
import Payment from './Pages/Booking/Payment';
import Confirmation from './Pages/Booking/Confirmation';
import SignIn from './Pages/Account/SignIn';
import MyAccount from './Pages/Account/MyAccount';
import ManageBookings from './Pages/Account/ManageBookings';
import BookedSpotDetail from './Pages/Account/BookedSpotDetail';
import ValidateParking from './Pages/ValidateParking';
import HostLanding from './Pages/Host/HostLanding';
import NewSpot from './Pages/Host/NewSpot';
import NewLot from './Pages/Host/NewLot';
import ManageSpots from './Pages/Host/ManageSpots';
import ManageLot from './Pages/Host/ManageLot';
import ManageSpotEdit from './Pages/Host/ManageSpotEdit';
import ManageSpotAvailability from './Pages/Host/ManageSpotAvailability';
import AdminLanding from './Pages/Admin/AdminLanding';
import AdminValidationSubmissions from './Pages/Admin/AdminValidationSubmissions';
import AdminTransactions from './Pages/Admin/AdminTransactions';
import AdminUsers from './Pages/Admin/AdminUsers';
import AdminUserDetail from './Pages/Admin/AdminUserDetail';
import AdminSpots from './Pages/Admin/AdminSpots';
import AdminContactUs from './Pages/Admin/AdminContactUs';
import AdminCoupons from './Pages/Admin/AdminCoupons';
import AdminPages from './Pages/Admin/AdminPages';
import AdminVehicleTypes from './Pages/Admin/AdminVehicleTypes';
import AdminSizes from './Pages/Admin/AdminSizes';
import AdminTransportation from './Pages/Admin/AdminTransportation';
import { Outlet } from 'react-router-dom';

function BookingLayoutRoute() {
  return (
    <BookingProvider>
      <Outlet />
    </BookingProvider>
  );
}

function App() {
  return (
    <AuthProvider>
    <Routes>
   <Route path="/" element={<Landing/>} />
   <Route path="/test" element={<Carousel/>} />
   <Route path="/mobile" element={<Mobile/>} />
   <Route path="/signin" element={<SignIn/>} />
   <Route path="/account" element={<MyAccount/>} />
   <Route path="/account/bookings" element={<ManageBookings/>} />
   <Route path="/account/bookings/:spotId" element={<BookedSpotDetail/>} />
   <Route path="/validate" element={<ValidateParking/>} />
   <Route path="/near/:searchId" element={<NearbySpots/>} />

   {/* Host portal — deliberately not linked from anywhere in the main
       site nav; only reached by typing /host directly. */}
   <Route path="/host" element={<HostLanding/>} />
   <Route path="/host/new-spot" element={<NewSpot/>} />
   <Route path="/host/new-lot" element={<NewLot/>} />
   <Route path="/host/manage" element={<ManageSpots/>} />
   <Route path="/host/manage/lot/:lotId" element={<ManageLot/>} />
   <Route path="/host/manage/spot/:spotId" element={<ManageSpotEdit/>} />
   <Route path="/host/manage/spot/:spotId/availability" element={<ManageSpotAvailability/>} />

   {/* Admin panel — deliberately not linked from anywhere in the main
       site nav; only reached by typing /admin directly. Gated on
       role.includes("admin"), not just being signed in. */}
   <Route path="/admin" element={<AdminLanding/>} />
   <Route path="/admin/validation-submissions" element={<AdminValidationSubmissions/>} />
   <Route path="/admin/transactions" element={<AdminTransactions/>} />
   <Route path="/admin/users" element={<AdminUsers/>} />
   <Route path="/admin/users/:userId" element={<AdminUserDetail/>} />
   <Route path="/admin/spots" element={<AdminSpots/>} />
   <Route path="/admin/contact-us" element={<AdminContactUs/>} />
   <Route path="/admin/coupons" element={<AdminCoupons/>} />
   <Route path="/admin/pages" element={<AdminPages/>} />
   <Route path="/admin/vehicle-types" element={<AdminVehicleTypes/>} />
   <Route path="/admin/sizes" element={<AdminSizes/>} />
   <Route path="/admin/transportation" element={<AdminTransportation/>} />

   <Route path="/r/:addressId" element={<BookingLayoutRoute/>}>
     <Route index element={<SpotsList/>} />
     <Route path=":spotId" element={<SpotDetail/>} />
     <Route path=":spotId/auth" element={<Auth/>} />
     <Route path=":spotId/verify" element={<VerifyCode/>} />
     <Route path=":spotId/profile" element={<Profile/>} />
     <Route path=":spotId/payment" element={<Payment/>} />
     <Route path=":spotId/confirmation" element={<Confirmation/>} />
   </Route>

   <Route />
    </Routes>
    </AuthProvider>
  );
}

export default App;
