import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiPackage, FiUsers, FiShoppingCart, FiDollarSign, FiAlertTriangle } from 'react-icons/fi';
import { dashboardAPI } from '../../services';
import { formatPrice } from '../../utils/helpers';
import LoadingScreen from '../../components/common/LoadingScreen';
import { getOrderStatusColor, getOrderStatusLabel } from '../../utils/helpers';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, ordersRes, productsRes] = await Promise.all([
          dashboardAPI.getStats(),
          dashboardAPI.getRecentOrders(),
          dashboardAPI.getTopProducts(),
        ]);
        setStats(statsRes.data.data);
        setRecentOrders(ordersRes.data.data || []);
        setTopProducts(productsRes.data.data || []);
      } catch (error) {
        console.error('Failed to load dashboard:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingScreen />;

  const statCards = [
    { label: 'Total Revenue', value: formatPrice(stats?.totalRevenue), icon: FiDollarSign, color: 'bg-green-500' },
    { label: 'Total Orders', value: stats?.totalOrders, icon: FiShoppingCart, color: 'bg-blue-500' },
    { label: 'Products', value: stats?.totalProducts, icon: FiPackage, color: 'bg-purple-500' },
    { label: 'Customers', value: stats?.totalUsers, icon: FiUsers, color: 'bg-primary-500' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500">Welcome to GlowCare Admin Panel</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl shadow-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
              </div>
              <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Recent Orders</h2>
            <Link to="/admin/orders" className="text-sm text-primary-500 hover:text-primary-600">View All</Link>
          </div>
          <div className="space-y-3">
            {recentOrders.slice(0, 5).map((order) => (
              <Link
                key={order._id}
                to={`/admin/orders/${order._id}`}
                className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="font-medium text-gray-900">{order.orderNumber}</p>
                  <p className="text-sm text-gray-500">{order.user?.firstName} {order.user?.lastName}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">{formatPrice(order.total)}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${getOrderStatusColor(order.orderStatus)}`}>
                    {getOrderStatusLabel(order.orderStatus)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-card p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Top Products</h2>
          <div className="space-y-3">
            {topProducts.slice(0, 5).map((product, idx) => (
              <div key={product._id} className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg">
                <span className="w-6 h-6 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-sm font-medium">
                  {idx + 1}
                </span>
                <div className="flex-1">
                  <p className="font-medium text-gray-900 line-clamp-1">{product.name}</p>
                  <p className="text-sm text-gray-500">{product.soldCount} sold</p>
                </div>
                <p className="font-medium">{formatPrice(product.price)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {stats?.lowStockCount > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-center gap-3">
          <FiAlertTriangle className="w-5 h-5 text-yellow-600" />
          <p className="text-yellow-800">
            {stats.lowStockCount} products are low on stock.{' '}
            <Link to="/admin/inventory" className="font-medium underline">View Inventory</Link>
          </p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
