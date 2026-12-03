/**
 * Product categories for UniMark marketplace
 * Used in Step 1 of the Give flow
 */

export const CATEGORIES = [
  {
    id: 'ELECTRONICS',
    label: 'Electronics',
    icon: '📱',
    description: 'Chargers, Cables, Adapters, Tech Accessories',
    color: 'blue',
  },
  {
    id: 'BOOKS_NOTES',
    label: 'Books & Notes',
    icon: '📚',
    description: 'Textbooks, Study Materials, Course Notes',
    color: 'green',
  },
  {
    id: 'LAB_GEAR',
    label: 'Lab Gear',
    icon: '🔬',
    description: 'Lab Coats, Safety Equipment, Lab Instruments',
    color: 'purple',
  },
  {
    id: 'CYCLES_MOBILITY',
    label: 'Cycles & Mobility',
    icon: '🚴',
    description: 'Bicycles, Skateboards, Scooters',
    color: 'orange',
  },
  {
    id: 'SPORTS_FITNESS',
    label: 'Sports & Fitness',
    icon: '⚽',
    description: 'Gym Equipment, Sports Gear, Fitness Accessories',
    color: 'red',
  },
  {
    id: 'HOSTEL_ESSENTIALS',
    label: 'Hostel Essentials',
    icon: '🏠',
    description: 'Kitchen Items, Room Decor, Daily Use Items',
    color: 'yellow',
  },
  {
    id: 'OTHER',
    label: 'Other',
    icon: '📦',
    description: 'Miscellaneous Items',
    color: 'gray',
  },
];

/**
 * Get category by ID
 * @param {string} categoryId - Category ID
 * @returns {Object|null} Category object or null
 */
export const getCategoryById = (categoryId) => {
  return CATEGORIES.find((cat) => cat.id === categoryId) || null;
};

/**
 * Get category color classes for Tailwind
 * @param {string} color - Color name
 * @returns {Object} Tailwind classes
 */
export const getCategoryColorClasses = (color) => {
  const colorMap = {
    blue: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-700',
      hover: 'hover:bg-blue-100',
      badge: 'bg-blue-100 text-blue-800',
    },
    green: {
      bg: 'bg-green-50',
      border: 'border-green-200',
      text: 'text-green-700',
      hover: 'hover:bg-green-100',
      badge: 'bg-green-100 text-green-800',
    },
    purple: {
      bg: 'bg-purple-50',
      border: 'border-purple-200',
      text: 'text-purple-700',
      hover: 'hover:bg-purple-100',
      badge: 'bg-purple-100 text-purple-800',
    },
    orange: {
      bg: 'bg-orange-50',
      border: 'border-orange-200',
      text: 'text-orange-700',
      hover: 'hover:bg-orange-100',
      badge: 'bg-orange-100 text-orange-800',
    },
    red: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-700',
      hover: 'hover:bg-red-100',
      badge: 'bg-red-100 text-red-800',
    },
    yellow: {
      bg: 'bg-yellow-50',
      border: 'border-yellow-200',
      text: 'text-yellow-700',
      hover: 'hover:bg-yellow-100',
      badge: 'bg-yellow-100 text-yellow-800',
    },
    gray: {
      bg: 'bg-gray-50',
      border: 'border-gray-200',
      text: 'text-gray-700',
      hover: 'hover:bg-gray-100',
      badge: 'bg-gray-100 text-gray-800',
    },
  };

  return colorMap[color] || colorMap.gray;
};

/**
 * Product status options
 */
export const PRODUCT_STATUS = {
  AVAILABLE: {
    value: 'AVAILABLE',
    label: 'Available',
    color: 'green',
    classes: 'bg-green-100 text-green-800 border-green-200',
  },
  RENTED: {
    value: 'RENTED',
    label: 'Rented',
    color: 'blue',
    classes: 'bg-blue-100 text-blue-800 border-blue-200',
  },
  UNAVAILABLE: {
    value: 'UNAVAILABLE',
    label: 'Unavailable',
    color: 'gray',
    classes: 'bg-gray-100 text-gray-800 border-gray-200',
  },
};

/**
 * Get status object by value
 * @param {string} status - Status value
 * @returns {Object} Status object
 */
export const getStatusByValue = (status) => {
  return PRODUCT_STATUS[status] || PRODUCT_STATUS.UNAVAILABLE;
};
