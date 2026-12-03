import { useNavigate } from 'react-router-dom';
import { CATEGORIES, getCategoryColorClasses } from '../../utils/categories';

const CategorySelection = () => {
  const navigate = useNavigate();

  const handleCategorySelect = (categoryId) => {
    // Navigate to product form with selected category
    navigate(`/give/create?category=${categoryId}`);
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center text-slate-600 hover:text-slate-900 mb-4"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            What would you like to lend?
          </h1>
          <p className="text-slate-600">
            Select a category to get started listing your item
          </p>
        </div>

        {/* Category Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CATEGORIES.map((category) => {
            const colorClasses = getCategoryColorClasses(category.color);

            return (
              <button
                key={category.id}
                onClick={() => handleCategorySelect(category.id)}
                className={`
                  ${colorClasses.bg} ${colorClasses.border} ${colorClasses.hover}
                  border-2 rounded-xl p-6 text-left transition-all duration-200
                  hover:shadow-md hover:scale-105 active:scale-100
                  focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2
                `}
              >
                <div className="flex items-start space-x-4">
                  {/* Icon */}
                  <div className="text-4xl flex-shrink-0">
                    {category.icon}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <h3 className={`text-lg font-semibold mb-1 ${colorClasses.text}`}>
                      {category.label}
                    </h3>
                    <p className="text-sm text-slate-600 line-clamp-2">
                      {category.description}
                    </p>
                  </div>

                  {/* Arrow */}
                  <svg
                    className={`w-5 h-5 flex-shrink-0 ${colorClasses.text}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </button>
            );
          })}
        </div>

        {/* Help Text */}
        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start space-x-3">
            <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
            <div>
              <h4 className="text-sm font-medium text-blue-900 mb-1">
                Tips for listing items
              </h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Take clear, well-lit photos of your item</li>
                <li>• Be honest about the condition and any wear</li>
                <li>• Set fair rental prices based on item value</li>
                <li>• Include all accessories that come with the item</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategorySelection;
