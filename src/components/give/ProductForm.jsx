import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getCategoryById, getCategoryColorClasses } from '../../utils/categories';
import { compressImage, validateImageFile, formatFileSize } from '../../utils/imageCompression';
import { productsStore } from '../../utils/store';

const ProductForm = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const categoryId = searchParams.get('category');
  const category = getCategoryById(categoryId);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    rentPerDay: '',
    securityDeposit: '0',
    image: null,
  });

  const [imagePreview, setImagePreview] = useState(null);
  const [compressing, setCompressing] = useState(false);
  const [compressedSize, setCompressedSize] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!category) {
      navigate('/give');
    }
  }, [category, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file
    const validation = validateImageFile(file);
    if (!validation.valid) {
      setErrors({ ...errors, image: validation.error });
      return;
    }

    setCompressing(true);
    setErrors({ ...errors, image: '' });

    try {
      // Compress image
      const compressedFile = await compressImage(file);
      
      setFormData({ ...formData, image: compressedFile });
      setCompressedSize(compressedFile.size);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(compressedFile);
    } catch (error) {
      setErrors({ ...errors, image: error.message });
    } finally {
      setCompressing(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (formData.title.length < 10 || formData.title.length > 60) {
      newErrors.title = 'Title must be between 10 and 60 characters';
    }

    if (formData.description.length < 20 || formData.description.length > 500) {
      newErrors.description = 'Description must be between 20 and 500 characters';
    }

    const rent = parseFloat(formData.rentPerDay);
    if (!rent || rent < 10 || rent > 5000) {
      newErrors.rentPerDay = 'Rent must be between ₹10 and ₹5000';
    }

    const deposit = parseFloat(formData.securityDeposit);
    if (isNaN(deposit) || deposit < 0 || deposit > 10000) {
      newErrors.securityDeposit = 'Deposit must be between ₹0 and ₹10000';
    }

    if (!formData.image) {
      newErrors.image = 'Please upload a product image';
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);

    try {
      // Convert image to base64 for localStorage storage
      // (In production this would be an S3 upload returning an imageKey)
      let imageUrl = null;
      if (formData.image) {
        imageUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(formData.image);
        });
      }

      productsStore.create({
        title: formData.title,
        description: formData.description,
        category: categoryId,
        rentPerDay: parseFloat(formData.rentPerDay),
        securityDeposit: parseFloat(formData.securityDeposit) || 0,
        imageKey: imageUrl || '',   // base64 doubles as imageKey locally
        imageUrl: imageUrl || '',
        hostelBlock: user.hostelBlock,
        status: 'AVAILABLE',
        ownerRegNo: user.registrationNumber || user.studentId,
        ownerName: user.fullName,
        ownerHostel: user.hostelBlock,
        ownerPhone: user.phoneNumber,
      });

      navigate('/profile?tab=products&success=true');
    } catch (error) {
      setErrors({ form: error.message });
    } finally {
      setLoading(false);
    }
  };

  if (!category) return null;

  const colorClasses = getCategoryColorClasses(category.color);

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/give')}
            className="flex items-center text-slate-600 hover:text-slate-900 mb-4"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Change Category
          </button>

          {/* Category Badge */}
          <div className={`inline-flex items-center px-4 py-2 rounded-lg ${colorClasses.badge} mb-4`}>
            <span className="text-2xl mr-2">{category.icon}</span>
            <span className="font-medium">{category.label}</span>
          </div>

          <h1 className="text-3xl font-bold text-slate-900 mb-2">List Your Item</h1>
          <p className="text-slate-600">Fill in the details to list your {category.label.toLowerCase()}</p>
        </div>

        {errors.form && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {errors.form}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Product Image *
            </label>
            <div
              className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                imagePreview ? 'border-primary' : 'border-slate-300 hover:border-primary'
              }`}
            >
              {imagePreview ? (
                <div className="space-y-3">
                  <img
                    src={imagePreview}
                    alt="Product Preview"
                    className="max-h-64 mx-auto rounded-lg border border-slate-200"
                  />
                  <div className="text-sm text-slate-600">
                    {compressedSize && `Optimized: ${formatFileSize(compressedSize)}`}
                  </div>
                  <label className="inline-block cursor-pointer text-primary hover:text-primary-dark font-medium">
                    Change Image
                    <input
                      type="file"
                      accept="image/jpeg,image/jpg,image/png"
                      onChange={handleImageChange}
                      className="hidden"
                      disabled={compressing}
                    />
                  </label>
                </div>
              ) : (
                <label className="cursor-pointer block">
                  <div className="space-y-2">
                    {compressing ? (
                      <>
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                        <p className="text-primary font-medium">Optimizing image...</p>
                      </>
                    ) : (
                      <>
                        <svg
                          className="mx-auto h-12 w-12 text-slate-400"
                          stroke="currentColor"
                          fill="none"
                          viewBox="0 0 48 48"
                        >
                          <path
                            d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <div className="text-slate-600">
                          <span className="text-primary font-medium">Upload a file</span> or drag and drop
                        </div>
                        <p className="text-xs text-slate-500">
                          PNG or JPG (will be optimized to ~250KB)
                        </p>
                      </>
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png"
                    onChange={handleImageChange}
                    className="hidden"
                    disabled={compressing}
                  />
                </label>
              )}
            </div>
            {errors.image && <p className="mt-2 text-sm text-red-600">{errors.image}</p>}
          </div>

          {/* Title */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-2">
              Product Title * <span className="text-slate-500 font-normal">({formData.title.length}/60)</span>
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="input-field"
              placeholder="e.g., iPhone Charger (Type-C, 20W)"
              maxLength={60}
              required
            />
            {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-2">
              Description * <span className="text-slate-500 font-normal">({formData.description.length}/500)</span>
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="input-field min-h-[120px]"
              placeholder="Describe the condition, included accessories, usage notes, any wear and tear..."
              maxLength={500}
              required
            />
            {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description}</p>}
          </div>

          {/* Rent and Deposit */}
          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="rentPerDay" className="block text-sm font-medium text-slate-700 mb-2">
                Daily Rent * (₹)
              </label>
              <input
                type="number"
                id="rentPerDay"
                name="rentPerDay"
                value={formData.rentPerDay}
                onChange={handleChange}
                className="input-field"
                placeholder="50"
                min="10"
                max="5000"
                required
              />
              {errors.rentPerDay && <p className="mt-1 text-sm text-red-600">{errors.rentPerDay}</p>}
            </div>

            <div>
              <label htmlFor="securityDeposit" className="block text-sm font-medium text-slate-700 mb-2">
                Security Deposit (₹)
              </label>
              <input
                type="number"
                id="securityDeposit"
                name="securityDeposit"
                value={formData.securityDeposit}
                onChange={handleChange}
                className="input-field"
                placeholder="0"
                min="0"
                max="10000"
              />
              {errors.securityDeposit && <p className="mt-1 text-sm text-red-600">{errors.securityDeposit}</p>}
            </div>
          </div>

          {/* Hostel Block (Read-only) */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Item Location
            </label>
            <input
              type="text"
              value={user?.hostelBlock || ''}
              className="input-field bg-slate-50 cursor-not-allowed"
              readOnly
            />
            <p className="mt-1 text-xs text-slate-500">From your profile</p>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || compressing}
            className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed py-3 text-lg"
          >
            {loading ? 'Listing Product...' : 'List Product'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProductForm;
