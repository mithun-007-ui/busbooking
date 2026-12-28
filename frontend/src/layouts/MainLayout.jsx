import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import { ROUTES } from '../constants/routes';

/**
 * Shared layout for public and booking screens with sticky Navbar and Footer.
 */
function MainLayout() {
  const location = useLocation();
  const hideFooter =
    location.pathname === ROUTES.LOGIN || location.pathname === ROUTES.REGISTER;

  return (
    <div className="min-h-screen flex flex-col bg-background-pink text-main-text font-body">
      <Navbar />
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
      {!hideFooter && <Footer />}
    </div>
  );
}

export default MainLayout;
