import { useState } from 'react';
import { getCategoryById, getStatusByValue } from '../../utils/categories';

const ProductCard = ({ product, onToggleStatus, onDelete }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const category = getCategoryById(product.category);
  const status = getStatusByValue(product.status);
  const canToggle = product.status !== 'RENTED';

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete(product.id);
    } catch (error) {
      console.error('Delete failed:', error);
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  return (
    <>
      <div className="card overflow-hidden hover:shadow-md transition-shadow">
        {/* Image */}
        <div className="aspect-video bg-slate-100 relative">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-400">
              <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
          )}

          {/* Status Badge */}
          <div className="absolute top-2 right-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium border ${status.classes}`}>
              {status.label}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          {/* Title and Category */}
          <div>
            <h3 className="font-semibold text-slate-900 line-clamp-2 mb-1">
              {product.title}
            </h3>
            {category && (
              <span className="text-xs text-slate-600">
                {category.icon} {category.label}
              </span>
            )}
          </div>

          {/* Description */}
          <p className="text-sm text-slate-600 line-clamp-2">
            {product.description}
          </p>

          {/* Pricing */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-200">
            <div>
              <span className="text-lg font-bold text-slate-900">₹{product.rentPerDay}</span>
              <span className="text-sm text-slate-500">/day</span>
            </div>
            {product.securityDeposit > 0 && (
              <div className="text-xs text-slate-500">
                Deposit: ₹{product.securityDeposit}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-200">
            {/* Toggle Availability */}
            <div className="flex items-center space-x-2">
              <span className="text-sm text-slate-600">
                {canToggle ? 'Available?' : 'Currently Rented'}
              </span>
              {canToggle && (
                <button
                  onClick={() => onToggleStatus(product.id, product.status)}
                  className={`
                    relative inline-flex h-6 w-11 items-center rounded-full transition-colors
                    ${product.status === 'AVAILABLE' ? 'bg-green-500' : 'bg-gray-300'}
                  `}
                  disabled={!canToggle}
                >
                  <span
                    className={`
                      inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                      ${product.status === 'AVAILABLE' ? 'translate-x-6' : 'translate-x-1'}
                    `}
                  />
                </button>
              )}
            </div>

            {/* Delete Button */}
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete product"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              Delete this listing?
            </h3>
            <p className="text-slate-600 mb-6">
              This will permanently delete "{product.title}" and remove its image from storage. This action cannot be undone.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                className="flex-1 btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProductCard;
