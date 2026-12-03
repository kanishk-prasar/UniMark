import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { productsStore, rentalStore } from '../utils/store';
import { CATEGORIES, getCategoryById } from '../utils/categories';

// ─── Hostel blocks (from LPU campus layout) ──────────────────────────────────
const HOSTEL_BLOCKS = [
  'All',
  'Block 32', 'Block 34', 'Block 36', 'Block 38', 'Block 40',
  'Block 44', 'Block 46', 'Block 48',
  'Girls Block 25', 'Girls Block 27', 'Girls Block 29',
  'Day Scholar',
];

const CATEGORY_FILTERS = [
  { id: 'ALL', label: 'All', icon: '🏪' },
  ...CATEGORIES.map((c) => ({ id: c.id, label: c.label, icon: c.icon })),
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

const daysBetween = (start, end) => {
  const s = new Date(start);
  const e = new Date(end);
  if (isNaN(s) || isNaN(e) || e <= s) return 0;
  return Math.ceil((e - s) / (1000 * 60 * 60 * 24));
};

const today = () => new Date().toISOString().split('T')[0];
const tomorrow = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
};

// ─── TakePage ─────────────────────────────────────────────────────────────────

const TakePage = () => {
  const { user } = useAuth();
  const ownerRegNo = user?.registrationNumber || user?.studentId;

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [hostelFilter, setHostelFilter] = useState('All');
  const [selectedProduct, setSelectedProduct] = useState(null);

  const load = useCallback(() => {
    setProducts(productsStore.marketplace(ownerRegNo));
  }, [ownerRegNo]);

  useEffect(() => { load(); }, [load]);

  // Filter logic
  const filtered = products.filter((p) => {
    const matchSearch =
      !search ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      (p.description || '').toLowerCase().includes(search.toLowerCase());
    const matchCat = categoryFilter === 'ALL' || p.category === categoryFilter;
    const matchHostel = hostelFilter === 'All' || p.hostelBlock === hostelFilter;
    return matchSearch && matchCat && matchHostel;
  });

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Take (Borrow Items)</h1>
          <p className="text-slate-600 mt-1">Browse items listed by fellow LPU students</p>
        </div>

        {/* Search */}
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search items…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>

        {/* Category Filter Chips */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {CATEGORY_FILTERS.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id)}
              className={`flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                categoryFilter === cat.id
                  ? 'bg-primary text-white border-primary'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-primary hover:text-primary'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        {/* Hostel Filter */}
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-slate-700 flex-shrink-0">Hostel / Block:</label>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {HOSTEL_BLOCKS.map((block) => (
              <button
                key={block}
                onClick={() => setHostelFilter(block)}
                className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                  hostelFilter === block
                    ? 'bg-slate-800 text-white border-slate-800'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                }`}
              >
                {block}
              </button>
            ))}
          </div>
        </div>

        {/* Results count */}
        <p className="text-sm text-slate-500">
          {filtered.length === 0
            ? 'No items match your filters.'
            : `${filtered.length} item${filtered.length !== 1 ? 's' : ''} available`}
        </p>

        {/* Product Grid */}
        {filtered.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((product) => (
              <MarketplaceCard
                key={product.id}
                product={product}
                onClick={() => setSelectedProduct(product)}
              />
            ))}
          </div>
        ) : (
          <div className="card p-12 text-center">
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Nothing here yet</h3>
            <p className="text-slate-600">
              {products.length === 0
                ? 'No items are available right now. Check back later or ask a friend to list something!'
                : 'Try adjusting your search or filters.'}
            </p>
          </div>
        )}
      </div>

      {/* Product Detail / Offer Modal */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          currentUser={user}
          onClose={() => { setSelectedProduct(null); load(); }}
        />
      )}
    </div>
  );
};

// ─── Marketplace Card ─────────────────────────────────────────────────────────

const MarketplaceCard = ({ product, onClick }) => {
  const cat = getCategoryById(product.category);
  return (
    <button
      onClick={onClick}
      className="card overflow-hidden text-left hover:shadow-md hover:-translate-y-0.5 transition-all group"
    >
      {/* Image */}
      <div className="aspect-video bg-slate-100 relative overflow-hidden">
        {product.imageUrl || product.imageKey ? (
          <img
            src={product.imageUrl || product.imageKey}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">
            {cat?.icon || '📦'}
          </div>
        )}
        <div className="absolute top-2 left-2">
          <span className="px-2 py-0.5 bg-green-500 text-white text-xs font-medium rounded-full">
            Available
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="p-4 space-y-2">
        <h3 className="font-semibold text-slate-900 line-clamp-2">{product.title}</h3>
        {cat && (
          <p className="text-xs text-slate-500">
            {cat.icon} {cat.label}
          </p>
        )}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <div>
            <span className="text-lg font-bold text-slate-900">₹{product.rentPerDay}</span>
            <span className="text-sm text-slate-500">/day</span>
          </div>
          <span className="text-xs text-slate-500 flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            </svg>
            {product.hostelBlock}
          </span>
        </div>
        {product.securityDeposit > 0 && (
          <p className="text-xs text-slate-500">Deposit: ₹{product.securityDeposit}</p>
        )}
        <div className="pt-1 flex items-center gap-1 text-xs text-slate-600">
          <div className="w-5 h-5 bg-gradient-to-br from-primary to-primary-dark rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-white text-xs font-bold">{product.ownerName?.charAt(0)}</span>
          </div>
          <span>{product.ownerName}</span>
          <span className="text-green-600 font-medium">✓</span>
        </div>
      </div>
    </button>
  );
};

// ─── Product Detail Modal ─────────────────────────────────────────────────────

const ProductDetailModal = ({ product, currentUser, onClose }) => {
  const cat = getCategoryById(product.category);
  const borrowerRegNo = currentUser?.registrationNumber || currentUser?.studentId;

  const [startDate, setStartDate] = useState(today());
  const [endDate, setEndDate] = useState(tomorrow());
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  // Check if the user already has a pending/accepted request for this product
  const existing = rentalStore
    .byBorrower(borrowerRegNo)
    .find((r) => r.productId === product.id && (r.status === 'PENDING' || r.status === 'ACCEPTED'));

  const totalDays = daysBetween(startDate, endDate);
  const totalRent = totalDays > 0 ? totalDays * product.rentPerDay : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (totalDays <= 0) {
      setError('End date must be after start date.');
      return;
    }

    setSubmitting(true);
    try {
      rentalStore.create({
        productId: product.id,
        productTitle: product.title,
        productImageKey: product.imageKey || product.imageUrl || '',

        borrowerRegNo,
        borrowerName: currentUser.fullName,
        borrowerHostel: currentUser.hostelBlock,
        borrowerPhone: currentUser.phoneNumber,

        ownerRegNo: product.ownerRegNo,
        ownerName: product.ownerName,
        ownerHostel: product.ownerHostel || product.hostelBlock,
        ownerPhone: product.ownerPhone,

        startDate,
        endDate,
        totalDays,
        totalRent,
        message: message.trim() || null,
      });

      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg sm:rounded-xl rounded-t-xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 sticky top-0 bg-white">
          <h2 className="font-bold text-slate-900 text-lg">Item Details</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Image */}
          {(product.imageUrl || product.imageKey) && (
            <div className="aspect-video rounded-lg overflow-hidden bg-slate-100">
              <img
                src={product.imageUrl || product.imageKey}
                alt={product.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Title + badge */}
          <div>
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className="text-xl font-bold text-slate-900">{product.title}</h3>
              {cat && (
                <span className="flex-shrink-0 px-2 py-0.5 bg-slate-100 text-slate-700 text-xs rounded-full">
                  {cat.icon} {cat.label}
                </span>
              )}
            </div>
            <p className="text-slate-600 text-sm">{product.description}</p>
          </div>

          {/* Pricing */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-50 rounded-lg p-3 text-center">
              <p className="text-xs text-slate-500 mb-1">Daily Rent</p>
              <p className="text-xl font-bold text-slate-900">₹{product.rentPerDay}</p>
            </div>
            {product.securityDeposit > 0 && (
              <div className="bg-slate-50 rounded-lg p-3 text-center">
                <p className="text-xs text-slate-500 mb-1">Security Deposit</p>
                <p className="text-xl font-bold text-slate-900">₹{product.securityDeposit}</p>
              </div>
            )}
          </div>

          {/* Owner verified badge */}
          <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-700 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold">{product.ownerName?.charAt(0)}</span>
            </div>
            <div>
              <p className="font-semibold text-slate-900 text-sm">{product.ownerName}</p>
              <p className="text-xs text-slate-600">{product.ownerHostel || product.hostelBlock}</p>
              <p className="text-xs text-green-700 font-medium">✓ Verified LPU Student · Contact unlocks on acceptance</p>
            </div>
          </div>

          {/* Already requested notice */}
          {existing && (
            <div className={`p-3 rounded-lg text-sm font-medium ${
              existing.status === 'PENDING'
                ? 'bg-yellow-50 border border-yellow-200 text-yellow-800'
                : 'bg-blue-50 border border-blue-200 text-blue-800'
            }`}>
              {existing.status === 'PENDING'
                ? '⏳ You already have a pending request for this item. Check "Take History" in My Profile.'
                : '✅ Your request was accepted! Check "Take History" for the owner\'s contact.'}
            </div>
          )}

          {submitted ? (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-center space-y-2">
              <div className="text-3xl">🎉</div>
              <p className="font-semibold text-green-800">Offer Sent!</p>
              <p className="text-sm text-green-700">
                The owner will review your request. You'll see the status in <strong>My Profile → Take History</strong>.
              </p>
              <button onClick={onClose} className="btn-primary w-full mt-2">
                Back to Browse
              </button>
            </div>
          ) : !existing ? (
            <form onSubmit={handleSubmit} className="space-y-4 border-t border-slate-200 pt-4">
              <h4 className="font-semibold text-slate-900">Send a Rental Request</h4>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    min={today()}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="input-field text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    min={startDate || today()}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="input-field text-sm"
                    required
                  />
                </div>
              </div>

              {/* Auto-calculated summary */}
              {totalDays > 0 && (
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">{totalDays} day{totalDays !== 1 ? 's' : ''} × ₹{product.rentPerDay}/day</span>
                    <span className="font-bold text-slate-900">₹{totalRent}</span>
                  </div>
                  {product.securityDeposit > 0 && (
                    <div className="flex justify-between mt-1 text-xs text-slate-500">
                      <span>Security deposit (refundable)</span>
                      <span>₹{product.securityDeposit}</span>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Message to owner <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Introduce yourself or mention why you need this item…"
                  className="input-field text-sm min-h-[80px]"
                  maxLength={300}
                />
              </div>

              {error && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || totalDays <= 0}
                className="w-full btn-primary py-3 disabled:opacity-50"
              >
                {submitting ? 'Sending…' : `Send Offer · ₹${totalRent}`}
              </button>
            </form>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default TakePage;
