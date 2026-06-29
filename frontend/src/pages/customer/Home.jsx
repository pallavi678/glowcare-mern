import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import ProductCard from '../../components/product/ProductCard';
import LoadingScreen from '../../components/common/LoadingScreen';
import { productAPI, categoryAPI, brandAPI } from '../../services';

const Home = () => {
  const [featured, setFeatured] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featuredRes, newRes, bestRes, catRes, brandRes] = await Promise.all([
          productAPI.getProducts({ featured: 'true', limit: 8 }),
          productAPI.getProducts({ newArrival: 'true', limit: 4 }),
          productAPI.getProducts({ bestSeller: 'true', limit: 4 }),
          categoryAPI.getCategories(),
          brandAPI.getBrands({ featured: 'true' }),
        ]);
        setFeatured(featuredRes.data.data || []);
        setNewArrivals(newRes.data.data || []);
        setBestSellers(bestRes.data.data || []);
        setCategories(catRes.data.data || []);
        setBrands(brandRes.data.data || []);
      } catch (error) {
        console.error('Failed to load home data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingScreen message="Loading GlowCare..." />;

  return (
    <div className="animate-fade-in">
      <section className="relative bg-gradient-to-br from-primary-50 via-white to-accent-50 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <span className="inline-block px-4 py-1.5 bg-primary-100 text-primary-700 text-sm font-medium rounded-full">
                Science-Backed Skincare
              </span>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                Radiant Skin Starts with{' '}
                <span className="text-primary-500">GlowCare</span>
              </h1>
              <p className="text-lg text-gray-600 max-w-lg">
                Discover premium skincare from Minimalist, CeraVe, The Ordinary and more.
                Curated for every skin type.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-primary-500 text-white font-medium rounded-lg hover:bg-primary-600 transition-colors"
                >
                  Shop Now
                  <FiArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/categories"
                  className="inline-flex items-center gap-2 px-6 py-3 border-2 border-gray-300 text-gray-700 font-medium rounded-lg hover:border-primary-500 hover:text-primary-500 transition-colors"
                >
                  Browse Categories
                </Link>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-2xl bg-gradient-to-br from-primary-200 to-primary-400 p-8 flex items-center justify-center">
                <div className="text-center text-white">
                  <p className="font-display text-3xl font-bold mb-2">Up to 30% Off</p>
                  <p className="text-primary-100">On selected skincare essentials</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="py-12 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl font-bold text-gray-900 mb-8">Shop by Category</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {categories.slice(0, 6).map((cat) => (
                <Link
                  key={cat._id}
                  to={`/products?category=${cat._id}`}
                  className="group p-6 bg-surface-muted rounded-xl text-center hover:bg-primary-50 hover:shadow-card transition-all"
                >
                  <div className="w-12 h-12 mx-auto mb-3 bg-primary-100 rounded-full flex items-center justify-center group-hover:bg-primary-200 transition-colors">
                    <span className="text-primary-600 font-bold text-lg">{cat.name[0]}</span>
                  </div>
                  <p className="font-medium text-gray-900 group-hover:text-primary-600 transition-colors">
                    {cat.name}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {featured.length > 0 && (
        <section className="py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-display text-2xl font-bold text-gray-900">Featured Products</h2>
              <Link to="/products?featured=true" className="text-primary-500 hover:text-primary-600 font-medium text-sm flex items-center gap-1">
                View All <FiArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {featured.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {brands.length > 0 && (
        <section className="py-12 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl font-bold text-gray-900 mb-8">Top Brands</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {brands.map((brand) => (
                <Link
                  key={brand._id}
                  to={`/products?brand=${brand._id}`}
                  className="p-6 border border-gray-200 rounded-xl text-center hover:border-primary-300 hover:shadow-card transition-all"
                >
                  <p className="font-semibold text-gray-900">{brand.name}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {newArrivals.length > 0 && (
        <section className="py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-display text-2xl font-bold text-gray-900">New Arrivals</h2>
              <Link to="/products?newArrival=true" className="text-primary-500 hover:text-primary-600 font-medium text-sm flex items-center gap-1">
                View All <FiArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {newArrivals.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {bestSellers.length > 0 && (
        <section className="py-12 bg-primary-500">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-display text-2xl font-bold text-white">Best Sellers</h2>
              <Link to="/products?bestSeller=true" className="text-white/90 hover:text-white font-medium text-sm flex items-center gap-1">
                View All <FiArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {bestSellers.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
