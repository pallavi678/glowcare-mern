import { Link } from 'react-router-dom';
import { FiHeart, FiShoppingBag } from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { getImageUrl } from '../../services/api';
import { formatPrice, calculateDiscount } from '../../utils/helpers';
import StarRating from '../common/StarRating';
import { addToCart } from '../../store/slices/cartSlice';
import { addToWishlist, removeFromWishlist } from '../../store/slices/wishlistSlice';

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const { wishlist } = useSelector((state) => state.wishlist);
  const { isAuthenticated } = useSelector((state) => state.auth);

  const isWishlisted = wishlist?.products?.some(
    (p) => p._id === product._id || p === product._id
  );

  const discount = calculateDiscount(product.price, product.comparePrice);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      return;
    }
    try {
      await dispatch(addToCart({ productId: product._id, quantity: 1 })).unwrap();
      toast.success('Added to cart');
    } catch (error) {
      toast.error(error);
    }
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error('Please login to save items');
      return;
    }
    try {
      if (isWishlisted) {
        await dispatch(removeFromWishlist(product._id)).unwrap();
        toast.success('Removed from wishlist');
      } else {
        await dispatch(addToWishlist(product._id)).unwrap();
        toast.success('Added to wishlist');
      }
    } catch (error) {
      toast.error(error);
    }
  };

  return (
    <Link
      to={`/products/${product.slug}`}
      className="group bg-white rounded-xl shadow-card hover:shadow-elevated transition-all duration-300 overflow-hidden"
    >
      <div className="relative aspect-square bg-surface-muted overflow-hidden">
        <img
          src={getImageUrl(product.thumbnail)}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/400x400/f5f5f5/999?text=GlowCare';
          }}
        />
        {discount > 0 && (
          <span className="absolute top-3 left-3 bg-primary-500 text-white text-xs font-semibold px-2 py-1 rounded">
            {discount}% OFF
          </span>
        )}
        {product.isNewArrival && (
          <span className="absolute top-3 right-3 bg-accent-500 text-white text-xs font-semibold px-2 py-1 rounded">
            NEW
          </span>
        )}
        <button
          onClick={handleWishlist}
          className="absolute bottom-3 right-3 w-9 h-9 bg-white rounded-full shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-primary-50"
        >
          <FiHeart className={`w-4 h-4 ${isWishlisted ? 'text-primary-500 fill-primary-500' : 'text-gray-600'}`} />
        </button>
        <button
          onClick={handleAddToCart}
          className="absolute bottom-3 left-3 w-9 h-9 bg-primary-500 rounded-full shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-primary-600"
        >
          <FiShoppingBag className="w-4 h-4 text-white" />
        </button>
      </div>
      <div className="p-4">
        {product.brand && (
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
            {product.brand.name || product.brand}
          </p>
        )}
        <h3 className="font-medium text-gray-900 line-clamp-2 mb-2 group-hover:text-primary-600 transition-colors">
          {product.name}
        </h3>
        <div className="flex items-center gap-1 mb-2">
          <StarRating rating={product.averageRating || 0} size="sm" />
          {product.reviewCount > 0 && (
            <span className="text-xs text-gray-500">({product.reviewCount})</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-gray-900">{formatPrice(product.price)}</span>
          {product.comparePrice > product.price && (
            <span className="text-sm text-gray-400 line-through">
              {formatPrice(product.comparePrice)}
            </span>
          )}
        </div>
        {product.stock === 0 && (
          <p className="text-xs text-red-500 mt-1">Out of Stock</p>
        )}
      </div>
    </Link>
  );
};

export default ProductCard;
