import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { orderAPI } from '../../services';
import { formatPrice } from '../../utils/helpers';
import LoadingScreen from '../../components/common/LoadingScreen';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import { fetchCart } from '../../store/slices/cartSlice';

const Checkout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { cart, loading } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      fullName: user?.addresses?.find((a) => a.isDefault)?.fullName || `${user?.firstName} ${user?.lastName}`,
      phone: user?.addresses?.find((a) => a.isDefault)?.phone || user?.phone || '',
      street: user?.addresses?.find((a) => a.isDefault)?.street || '',
      city: user?.addresses?.find((a) => a.isDefault)?.city || '',
      state: user?.addresses?.find((a) => a.isDefault)?.state || '',
      zipCode: user?.addresses?.find((a) => a.isDefault)?.zipCode || '',
      country: 'India',
      paymentMethod: 'cod',
    },
  });

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  const onSubmit = async (data) => {
    if (!cart?.items?.length) {
      toast.error('Cart is empty');
      return;
    }

    setSubmitting(true);
    try {
      const { data: res } = await orderAPI.createOrder({
        shippingAddress: {
          fullName: data.fullName,
          phone: data.phone,
          street: data.street,
          city: data.city,
          state: data.state,
          zipCode: data.zipCode,
          country: data.country,
        },
        paymentMethod: data.paymentMethod,
        notes: data.notes,
      });
      toast.success('Order placed successfully!');
      navigate(`/orders/${res.data.order._id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to place order');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingScreen />;

  const items = cart?.items || [];
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = cart?.couponDiscount || 0;
  const shipping = subtotal > 999 ? 0 : subtotal > 0 ? 99 : 0;
  const tax = Math.round((subtotal - discount) * 0.18);
  const total = subtotal - discount + shipping + tax;

  const paymentOptions = [
    { value: 'cod', label: 'Cash on Delivery' },
    { value: 'upi', label: 'UPI' },
    { value: 'card', label: 'Credit/Debit Card' },
    { value: 'wallet', label: 'Wallet' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-card p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Shipping Address</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Full Name" error={errors.fullName?.message} {...register('fullName', { required: 'Required' })} />
              <Input label="Phone" error={errors.phone?.message} {...register('phone', { required: 'Required' })} />
              <div className="sm:col-span-2">
                <Input label="Street Address" error={errors.street?.message} {...register('street', { required: 'Required' })} />
              </div>
              <Input label="City" error={errors.city?.message} {...register('city', { required: 'Required' })} />
              <Input label="State" error={errors.state?.message} {...register('state', { required: 'Required' })} />
              <Input label="Zip Code" error={errors.zipCode?.message} {...register('zipCode', { required: 'Required' })} />
              <Input label="Country" {...register('country')} />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-card p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Payment Method</h2>
            <Select
              options={paymentOptions}
              {...register('paymentMethod')}
            />
          </div>

          <div className="bg-white rounded-xl shadow-card p-6">
            <Input label="Order Notes (optional)" {...register('notes')} />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-card p-6 space-y-4">
          <h2 className="font-semibold text-gray-900 text-lg">Order Summary</h2>
          <div className="space-y-2 text-sm">
            {items.map((item) => (
              <div key={item.product._id} className="flex justify-between">
                <span className="text-gray-600 truncate">{item.product.name} x{item.quantity}</span>
                <span className="font-medium">{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
            <div className="border-t pt-2 space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Shipping</span>
                <span>{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Tax (18%)</span>
                <span>{formatPrice(tax)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold pt-2 border-t">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>
          </div>
          <Button type="submit" className="w-full" size="lg" loading={submitting}>
            Place Order
          </Button>
        </div>
      </form>
    </div>
  );
};

export default Checkout;
