import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { productAPI, categoryAPI, brandAPI } from '../../services';
import LoadingScreen from '../../components/common/LoadingScreen';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';

const ProductForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [loading, setLoading] = useState(isEdit);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [images, setImages] = useState([]);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, brandRes] = await Promise.all([
          categoryAPI.getCategories(),
          brandAPI.getBrands(),
        ]);
        setCategories(catRes.data.data || []);
        setBrands(brandRes.data.data || []);

        if (isEdit) {
          const { data } = await productAPI.getProductById(id);
          const product = data.data.product;
          reset({
            name: product.name,
            description: product.description,
            shortDescription: product.shortDescription,
            price: product.price,
            comparePrice: product.comparePrice,
            sku: product.sku,
            category: product.category._id || product.category,
            brand: product.brand._id || product.brand,
            stock: product.stock,
            lowStockThreshold: product.lowStockThreshold,
            howToUse: product.howToUse,
            volume: product.volume,
            weight: product.weight,
            isActive: product.isActive,
            isFeatured: product.isFeatured,
            isNewArrival: product.isNewArrival,
            isBestSeller: product.isBestSeller,
          });
        }
      } catch (error) {
        toast.error('Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, isEdit, reset]);

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();
      Object.keys(data).forEach((key) => {
        if (data[key] !== undefined && data[key] !== null) {
          formData.append(key, data[key]);
        }
      });
      images.forEach((file) => formData.append('images', file));

      if (isEdit) {
        await productAPI.updateProduct(id, formData);
        toast.success('Product updated');
      } else {
        await productAPI.createProduct(formData);
        toast.success('Product created');
      }
      navigate('/admin/products');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save product');
    }
  };

  if (loading) return <LoadingScreen />;

  const categoryOptions = categories.map((c) => ({ value: c._id, label: c.name }));
  const brandOptions = brands.map((b) => ({ value: b._id, label: b.name }));

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {isEdit ? 'Edit Product' : 'Add Product'}
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-xl shadow-card p-6 space-y-6">
        <div className="grid sm:grid-cols-2 gap-4">
          <Input label="Product Name" error={errors.name?.message} {...register('name', { required: 'Required' })} />
          <Input label="SKU" {...register('sku')} />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            {...register('description', { required: 'Required' })}
            rows={4}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <Input label="Short Description" {...register('shortDescription')} />

        <div className="grid sm:grid-cols-2 gap-4">
          <Input label="Price" type="number" error={errors.price?.message} {...register('price', { required: 'Required' })} />
          <Input label="Compare Price" type="number" {...register('comparePrice')} />
          <Input label="Stock" type="number" error={errors.stock?.message} {...register('stock', { required: 'Required' })} />
          <Input label="Low Stock Threshold" type="number" {...register('lowStockThreshold')} />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Select label="Category" options={categoryOptions} placeholder="Select category" error={errors.category?.message} {...register('category', { required: 'Required' })} />
          <Select label="Brand" options={brandOptions} placeholder="Select brand" error={errors.brand?.message} {...register('brand', { required: 'Required' })} />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Input label="Volume" {...register('volume')} />
          <Input label="Weight" {...register('weight')} />
        </div>

        <Input label="How to Use" {...register('howToUse')} />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Product Images</label>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => setImages(Array.from(e.target.files))}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          />
        </div>

        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-2">
            <input type="checkbox" {...register('isActive')} className="rounded" />
            <span className="text-sm">Active</span>
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" {...register('isFeatured')} className="rounded" />
            <span className="text-sm">Featured</span>
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" {...register('isNewArrival')} className="rounded" />
            <span className="text-sm">New Arrival</span>
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" {...register('isBestSeller')} className="rounded" />
            <span className="text-sm">Best Seller</span>
          </label>
        </div>

        <div className="flex gap-4">
          <Button type="submit">{isEdit ? 'Update Product' : 'Create Product'}</Button>
          <Button variant="secondary" onClick={() => navigate('/admin/products')}>Cancel</Button>
        </div>
      </form>
    </div>
  );
};

export default ProductForm;
