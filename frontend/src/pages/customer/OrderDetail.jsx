import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { orderAPI } from '../../services';
import { getImageUrl } from '../../services/api';
import { formatPrice, formatDateTime, getOrderStatusColor, getOrderStatusLabel } from '../../utils/helpers';
import LoadingScreen from '../../components/common/LoadingScreen';
import Button from '../../components/common/Button';

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    orderAPI.getOrderById(id)
      .then((res) => setOrder(res.data.data.order))
      .catch(() => toast.error('Order not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel this order?')) return;
    setCancelling(true);
    try {
      const { data } = await orderAPI.cancelOrder(id, 'Cancelled by customer');
      setOrder(data.data.order);
      toast.success('Order cancelled');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <LoadingScreen />;
  if (!order) return null;

  const canCancel = ['pending', 'confirmed'].includes(order.orderStatus);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-gray-900">Order Details</h1>
          <p className="text-gray-500 mt-1">{order.orderNumber}</p>
        </div>
        <span className={`px-4 py-2 rounded-full text-sm font-medium ${getOrderStatusColor(order.orderStatus)}`}>
          {getOrderStatusLabel(order.orderStatus)}
        </span>
      </div>

      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-card p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Items</h2>
          <div className="space-y-4">
            {order.items.map((item) => (
              <div key={item._id} className="flex gap-4">
                <img
                  src={getImageUrl(item.image)}
                  alt={item.name}
                  className="w-16 h-16 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{item.name}</p>
                  <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                </div>
                <p className="font-medium">{formatPrice(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-card p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Shipping Address</h2>
            <p className="text-gray-600">
              {order.shippingAddress.fullName}<br />
              {order.shippingAddress.street}<br />
              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}<br />
              {order.shippingAddress.phone}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-card p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Order Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
              {order.discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatPrice(order.discount)}</span></div>}
              <div className="flex justify-between"><span>Shipping</span><span>{formatPrice(order.shippingCost)}</span></div>
              <div className="flex justify-between"><span>Tax</span><span>{formatPrice(order.tax)}</span></div>
              <div className="flex justify-between font-bold text-lg pt-2 border-t"><span>Total</span><span>{formatPrice(order.total)}</span></div>
            </div>
          </div>
        </div>

        {order.statusHistory?.length > 0 && (
          <div className="bg-white rounded-xl shadow-card p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Order Timeline</h2>
            <div className="space-y-3">
              {order.statusHistory.map((status, idx) => (
                <div key={idx} className="flex items-center gap-3 text-sm">
                  <div className="w-2 h-2 bg-primary-500 rounded-full" />
                  <span className="font-medium capitalize">{status.status}</span>
                  <span className="text-gray-500">{formatDateTime(status.date)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-4">
          <Link to="/orders"><Button variant="secondary">Back to Orders</Button></Link>
          {canCancel && (
            <Button variant="danger" onClick={handleCancel} loading={cancelling}>
              Cancel Order
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
