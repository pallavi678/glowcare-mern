import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { categoryAPI } from '../../services';
import LoadingScreen from '../../components/common/LoadingScreen';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    categoryAPI.getCategories()
      .then((res) => setCategories(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingScreen />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display text-3xl font-bold text-gray-900 mb-8">Categories</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
        {categories.map((cat) => (
          <Link
            key={cat._id}
            to={`/products?category=${cat._id}`}
            className="group bg-white rounded-xl shadow-card p-8 text-center hover:shadow-elevated transition-all"
          >
            <div className="w-16 h-16 mx-auto mb-4 bg-primary-100 rounded-full flex items-center justify-center group-hover:bg-primary-200 transition-colors">
              <span className="text-2xl font-bold text-primary-600">{cat.name[0]}</span>
            </div>
            <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
              {cat.name}
            </h3>
            {cat.description && (
              <p className="text-sm text-gray-500 mt-2 line-clamp-2">{cat.description}</p>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Categories;
