import { createBrowserRouter } from 'react-router';
import RootLayout from '../components/RootLayout/RootLayout';
import Home from '../pages/Home/Home';
import Catalog from '../pages/Catalog/Catalog';
import Guide from '../pages/Guide/Guide';
import Favorites from '../pages/Favorites/Favorites';
import Compare from '../pages/Compare/Compare';
import Delivery from '../pages/Delivery/Delivery';
import About from '../pages/About/About';
import Cart from '../pages/Cart/Cart';
import Profile from '../pages/Profile/Profile';
import NotFound from '../pages/NotFound/NotFound';

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'catalog', element: <Catalog /> },
      { path: 'guide', element: <Guide /> },
      { path: 'favorites', element: <Favorites /> },
      { path: 'compare', element: <Compare /> },
      { path: 'delivery', element: <Delivery /> },
      { path: 'about', element: <About /> },
      { path: 'cart', element: <Cart /> },
      { path: 'profile', element: <Profile /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

export default router;
