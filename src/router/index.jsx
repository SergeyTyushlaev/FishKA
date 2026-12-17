import { lazy } from 'react';
import { createBrowserRouter } from 'react-router';
import RootLayout from '../components/RootLayout/RootLayout';
import Home from '../pages/Home/Home';

const Catalog = lazy(() => import('../pages/Catalog/Catalog'));
const Guide = lazy(() => import('../pages/Guide/Guide'));
const Favorites = lazy(() => import('../pages/Favorites/Favorites'));
const Compare = lazy(() => import('../pages/Compare/Compare'));
const Delivery = lazy(() => import('../pages/Delivery/Delivery'));
const About = lazy(() => import('../pages/About/About'));
const Cart = lazy(() => import('../pages/Cart/Cart'));
const Profile = lazy(() => import('../pages/Profile/Profile'));
const NotFound = lazy(() => import('../pages/NotFound/NotFound'));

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
