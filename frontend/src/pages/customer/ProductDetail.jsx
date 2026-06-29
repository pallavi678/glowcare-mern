import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { FiHeart, FiShoppingBag, FiMinus, FiPlus } from 'react-icons/fi';
import { getImageUrl } from '../../services/api';
import { productAPI, reviewAPI } from '../../services';
import { formatPrice, calculateDiscount } from '../../utils/helpers';
import LoadingScreen from '../../components/common/LoadingScreen';
import StarRating from '../../components/common/StarRating';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import { addToCart } from '../../store/slices/cartSlice';
import { addToWishlist, removeFromWishlist } from '../../store/slices/wishlistSlice';

const ProductDetail = () => {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const { wishlist } = useSelector((state) => state.wishlist);

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [activeTab, setActiveTab] = useState('description');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await productAPI.getProductBySlug(slug);
        setProduct(data.data.product);
        const reviewRes = await reviewAPI.getProductReviews(data.data.product._id);
        setReviews(reviewRes.data.data || []);
      } catch (error) {
        toast.error('Product not found');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [slug]);

  if (loading) return <LoadingScreen />;
  if (!product) return null;

  const isWishlisted = wishlist?.products?.some(
    (p) => p._id === product._id || p === product._id
  );
  const discount = calculateDiscount(product.price, product.comparePrice);
  const images = product.images?.length > 0 ? product.images : [product.thumbnail];

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      return;
    }
    try {
      await dispatch(addToCart({ productId: product._id, quantity })).unwrap();
      toast.success('Added to cart');
    } catch (error) {
      toast.error(error);
    }
  };

  const handleWishlist = async () => {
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

  const tabs = [
    { id: 'description', label: 'Description' },
    { id: 'ingredients', label: 'Ingredients' },
    { id: 'howToUse', label: 'How to Use' },
    { id: 'reviews', label: `Reviews (${reviews.length})` },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
        <div className="space-y-4">
          <div className="aspect-square bg-surface-muted rounded-2xl overflow-hidden">
            <img
              src={getImageUrl(images[selectedImage])}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/600x600/f5f5f5/999?text=GlowCare';
              }}
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`w-20 h-20 rounded-lg overflow-hidden border-2 ${
                    selectedImage === idx ? 'border-primary-500' : 'border-transparent'
                  }`}
                >
                  <img src={getImageUrl(img)} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          {product.brand && (
            <p className="text-sm text-gray-500 uppercase tracking-wide">
              {product.brand.name}
            </p>
          )}
          <h1 className="font-display text-3xl font-bold text-gray-900">{product.name}</h1>

          <div className="flex items-center gap-4">
            <StarRating rating={product.averageRating} size="md" showValue />
            <span className="text-gray-500">({product.reviewCount} reviews)</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-3xl font-bold text-gray-900">{formatPrice(product.price)}</span>
            {product.comparePrice > product.price && (
              <>
                <span className="text-xl text-gray-400 line-through">
                  {formatPrice(product.comparePrice)}
                </span>
                <Badge variant="primary">{discount}% OFF</Badge>
              </>
            )}
          </div>

          {product.shortDescription && (
            <p className="text-gray-600">{product.shortDescription}</p>
          )}

          {product.benefits?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {product.benefits.map((benefit) => (
                <Badge key={benefit} variant="success">{benefit}</Badge>
              ))}
            </div>
          )}

          {product.skinType?.length > 0 && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Suitable for:</p>
              <div className="flex flex-wrap gap-2">
                {product.skinType.map((type) => (
                  <Badge key={type} variant="info" className="capitalize">{type}</Badge>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-4">
            <div className="flex items-center border border-gray-300 rounded-lg">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="p-3 hover:bg-gray-50"
              >
                <FiMinus className="w-4 h-4" />
              </button>
              <span className="px-4 font-medium">{quantity}</span>
              <button
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                className="p-3 hover:bg-gray-50"
              >
                <FiPlus className="w-4 h-4" />
              </button>
            </div>
            <span className="text-sm text-gray-500">
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </div>

          <div className="flex gap-4">
            <Button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="flex-1"
              size="lg"
            >
              <FiShoppingBag className="w-5 h-5 mr-2" />
              Add to Cart
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={handleWishlist}
            >
              <FiHeart className={`w-5 h-5 ${isWishlisted ? 'fill-primary-500 text-primary-500' : ''}`} />
            </Button>
          </div>

          {product.volume && (
            <p className="text-sm text-gray-500">Size: {product.volume}</p>
          )}
        </div>
      </div>

      <div className="mt-12">
        <div className="border-b border-gray-200">
          <nav className="flex gap-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-500'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="py-8">
          {activeTab === 'description' && (
            <div className="prose max-w-none text-gray-600">
              <p>{product.description}</p>
            </div>
          )}
          {activeTab === 'ingredients' && (
            <ul className="list-disc list-inside space-y-1 text-gray-600">
              {product.ingredients?.map((ing) => (
                <li key={ing}>{ing}</li>
              ))}
            </ul>
          )}
          {activeTab === 'howToUse' && (
            <p className="text-gray-600">{product.howToUse || 'No usage instructions provided.'}</p>
          )}
          {activeTab === 'reviews' && (
            <div className="space-y-6">
              {reviews.length === 0 ? (
                <p className="text-gray-500">No reviews yet. Be the first to review!</p>
              ) : (
                reviews.map((review) => (
                  <div key={review._id} className="border-b border-gray-100 pb-6">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                        <span className="text-primary-600 font-medium">
                          {review.user?.firstName?.[0]}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {review.user?.firstName} {review.user?.lastName}
                        </p>
                        <StarRating rating={review.rating} size="sm" />
                      </div>
                    </div>
                    {review.title && <p className="font-medium text-gray-900 mb-1">{review.title}</p>}
                    <p className="text-gray-600">{review.comment}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
