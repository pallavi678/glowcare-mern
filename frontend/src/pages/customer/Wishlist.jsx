import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiHeart, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { getImageUrl } from '../../services/api';
import { formatPrice } from '../../utils/helpers';
import LoadingScreen from '../../components/common/LoadingScreen';
import EmptyState from '../../components/common/EmptyState';
import Button from '../../components/common/Button';
import { fetchWishlist, removeFromWishlist } from '../../store/slices/wishlistSlice';
import { addToCart } from '../../store/slices/cartSlice';

const Wishlist = () => {
  const dispatch = useDispatch();
  const { wishlist, loading } = useSelector((state) => state.wishlist);

  useEffect(() => {
    dispatch(fetchWishlist());
  }, [dispatch]);

  const handleRemove = async (productId) => {
    try {
      await dispatch(removeFromWishlist(productId)).unwrap();
      toast.success('Removed from wishlist');
    } catch (error) {
      toast.error(error);
    }
  };

  const handleAddToCart = async (productId) => {
    try {
      await dispatch(addToCart({ productId, quantity: 1 })).unwrap();
      toast.success('Added to cart');
    } catch (error) {
      toast.error(error);
    }
  };

  if (loading) return <LoadingScreen />;

  const products = wishlist?.products || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display text-3xl font-bold text-gray-900 mb-8">My Wishlist</h1>

      {products.length === 0 ? (
        <EmptyState
          icon={FiHeart}
          title="Your wishlist is empty"
          description="Save products you love for later"
          action={<Link to="/products"><Button>Browse Products</Button></Link>}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <div key={product._id} className="bg-white rounded-xl shadow-card p-4 flex gap-4">
              <Link to={`/products/${product.slug}`}>
                <img
                  src={getImageUrl(product.thumbnail)}
                  alt={product.name}
                  className="w-24 h-24 object-cover rounded-lg"
                />
              </Link>
              <div className="flex-1">
                <Link to={`/products/${product.slug}`} className="font-medium text-gray-900 hover:text-primary-600">
                  {product.name}
                </Link>
                <p className="text-lg font-bold text-gray-900 mt-1">{formatPrice(product.price)}</p>
                <div className="flex gap-2 mt-3">
                  <Button size="sm" onClick={() => handleAddToCart(product._id)} disabled={product.stock === 0}>
                    Add to Cart
                  </Button>
                  <button
                    onClick={() => handleRemove(product._id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
