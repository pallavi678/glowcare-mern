import { useEffect, useState } from 'react';
import { FiAlertTriangle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { productAPI } from '../../services';
import LoadingScreen from '../../components/common/LoadingScreen';
import Badge from '../../components/common/Badge';

const AdminInventory = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    productAPI.getLowStock()
      .then((res) => setProducts(res.data.data || []))
      .catch(() => toast.error('Failed to load inventory'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingScreen />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Inventory Management</h1>
        <p className="text-gray-500">Products with low stock levels</p>
      </div>

      {products.length === 0 ? (
        <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
          <p className="text-green-800 font-medium">All products are well stocked!</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-card overflow-hidden">
          <div className="bg-yellow-50 border-b border-yellow-200 px-6 py-3 flex items-center gap-2">
            <FiAlertTriangle className="w-5 h-5 text-yellow-600" />
            <span className="text-yellow-800 font-medium">{products.length} products need attention</span>
          </div>
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Product</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Category</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Brand</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Current Stock</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Threshold</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {products.map((product) => (
                <tr key={product._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium">{product.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{product.category?.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{product.brand?.name}</td>
                  <td className="px-6 py-4">
                    <span className="text-red-600 font-bold">{product.stock}</span>
                  </td>
                  <td className="px-6 py-4 text-sm">{product.lowStockThreshold}</td>
                  <td className="px-6 py-4">
                    {product.stock === 0 ? (
                      <Badge variant="danger">Out of Stock</Badge>
                    ) : (
                      <Badge variant="warning">Low Stock</Badge>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminInventory;
