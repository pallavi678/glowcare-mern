import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { dashboardAPI } from '../../services';
import { formatPrice } from '../../utils/helpers';
import LoadingScreen from '../../components/common/LoadingScreen';

const COLORS = ['#e91e63', '#f472b6', '#fb923c', '#34d399', '#60a5fa', '#a78bfa'];

const AdminAnalytics = () => {
  const [revenueData, setRevenueData] = useState([]);
  const [orderStatus, setOrderStatus] = useState([]);
  const [categoryDist, setCategoryDist] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [revenueRes, statusRes, catRes, statsRes] = await Promise.all([
          dashboardAPI.getRevenueChart(30),
          dashboardAPI.getOrderStatus(),
          dashboardAPI.getCategoryDistribution(),
          dashboardAPI.getStats(),
        ]);
        setRevenueData(revenueRes.data.data || []);
        setOrderStatus(statusRes.data.data || []);
        setCategoryDist(catRes.data.data || []);
        setStats(statsRes.data.data);
      } catch (error) {
        console.error('Failed to load analytics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingScreen />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-500">Business insights and performance metrics</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-card p-6">
          <p className="text-sm text-gray-500">Monthly Revenue</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{formatPrice(stats?.monthlyRevenue)}</p>
          <p className="text-sm text-green-600 mt-1">+{stats?.revenueGrowth}% vs last month</p>
        </div>
        <div className="bg-white rounded-xl shadow-card p-6">
          <p className="text-sm text-gray-500">Monthly Orders</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{stats?.monthlyOrders}</p>
        </div>
        <div className="bg-white rounded-xl shadow-card p-6">
          <p className="text-sm text-gray-500">Pending Orders</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{stats?.pendingOrders}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-card p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Revenue (Last 30 Days)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="_id" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value) => formatPrice(value)} />
              <Bar dataKey="revenue" fill="#e91e63" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-card p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Order Status Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={orderStatus}
                dataKey="count"
                nameKey="_id"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={({ _id, count }) => `${_id}: ${count}`}
              >
                {orderStatus.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-card p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Products by Category</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={categoryDist} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" tick={{ fontSize: 12 }} />
            <YAxis dataKey="name" type="category" tick={{ fontSize: 12 }} width={100} />
            <Tooltip />
            <Bar dataKey="count" fill="#f472b6" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AdminAnalytics;
