import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MenuPage from '@/pages/Menu';
import CheckoutPage from '@/pages/Checkout';
import OrdersPage from '@/pages/Orders';
import OrderDetailPage from '@/pages/OrderDetail';
import AdminLayout from '@/pages/admin/AdminLayout';
import AdminOrdersPage from '@/pages/admin/AdminOrders';
import AdminDishesPage from '@/pages/admin/AdminDishes';
import AdminStatsPage from '@/pages/admin/AdminStats';
import ErrorBoundary from '@/components/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          <Route path='/' element={<MenuPage />} />
          <Route path='/checkout' element={<CheckoutPage />} />
          <Route path='/orders' element={<OrdersPage />} />
          <Route path='/orders/:id' element={<OrderDetailPage />} />
          <Route path='/admin' element={<AdminLayout />}>
            <Route index element={<Navigate to='orders' replace />} />
            <Route path='orders' element={<AdminOrdersPage />} />
            <Route path='dishes' element={<AdminDishesPage />} />
            <Route path='stats' element={<AdminStatsPage />} />
          </Route>
        </Routes>
      </Router>
    </ErrorBoundary>
  );
}
