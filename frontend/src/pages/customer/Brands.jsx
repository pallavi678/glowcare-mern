import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { brandAPI } from '../../services';
import LoadingScreen from '../../components/common/LoadingScreen';

const Brands = () => {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    brandAPI.getBrands()
      .then((res) => setBrands(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingScreen />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display text-3xl font-bold text-gray-900 mb-8">Brands</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
        {brands.map((brand) => (
          <Link
            key={brand._id}
            to={`/products?brand=${brand._id}`}
            className="group bg-white rounded-xl shadow-card p-8 text-center hover:shadow-elevated transition-all"
          >
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center group-hover:bg-primary-50 transition-colors">
              <span className="text-xl font-bold text-gray-700 group-hover:text-primary-600">
                {brand.name[0]}
              </span>
            </div>
            <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
              {brand.name}
            </h3>
            {brand.description && (
              <p className="text-sm text-gray-500 mt-2 line-clamp-2">{brand.description}</p>
            )}
            {brand.isFeatured && (
              <span className="inline-block mt-2 px-2 py-0.5 bg-primary-100 text-primary-700 text-xs rounded-full">
                Featured
              </span>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Brands;
