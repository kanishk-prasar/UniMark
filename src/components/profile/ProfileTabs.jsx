import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ProductCard from './ProductCard';
import { productsStore, rentalStore } from '../../utils/store';
import { getCategoryById, getStatusByValue } from '../../utils/categories';

const ProfileTabs = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'products');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSuccessToast, setShowSuccessToast] = useState(searchParams.get('success') === 'true');

  const ownerRegNo = user?.registrationNumber || user?.studentId;

  const loadProducts = useCallback(() => {
    if (!ownerRegNo) return;
    setLoading(true);
    try {
      setProducts(productsStore.byOwner(ownerRegNo));
    } finally {
      setLoading(false);
    }
  }, [ownerRegNo]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    if (showSuccessToast) {
      const timer = setTimeout(() => {
        setShowSuccessToast(false);
        setSearchParams({ tab: 'products' });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [showSuccessToast, setSearchParams]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
  };

  const handleToggleStatus = (productId, currentStatus) => {
    const newStatus = currentStatus === 'AVAILABLE' ? 'UNAVAILABLE' : 'AVAILABLE';
    productsStore.update(productId, { status: newStatus });
    loadProducts();
  };

  const handleDeleteProduct = (productId) => {
    productsStore.delete(productId);
    loadProducts();
  };

  const tabs = [
    { id: 'products', label: 'My Products' },
    { id: 'give', label: 'Give History' },
    { id: 'take', label: 'Take History' },
  ];

  return (
    <div className="card">
      {/* Success Toast */}
      {showSuccessToast && (
        <div className="fixed top-4 right-4 z-50 animate-slide-in">
          <div className="bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center space-x-3">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span className="font-medium">Product listed successfully!</span>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="border-b border-slate-200">
        <div className="flex overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`px-6 py-4 text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
              {tab.id === 'give' && <IncomingBadge ownerRegNo={ownerRegNo} />}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-6 md:p-8">
        {activeTab === 'products' && (
          <MyProductsTab
            products={products}
            loading={loading}
            onToggleStatus={handleToggleStatus}
            onDelete={handleDeleteProduct}
          />
        )}
        {activeTab === 'give' && (
          <GiveHistoryTab ownerRegNo={ownerRegNo} onProductUpdate={loadProducts} />
        )}
        {activeTab === 'take' && <TakeHistoryTab borrowerRegNo={ownerRegNo} />}
      </div>
    </div>
  );
};

// ─── Inline pending badge ────────────────────────────────────────────────────

const IncomingBadge = ({ ownerRegNo }) => {
  const count = ownerRegNo ? rentalStore.pendingCountForOwner(ownerRegNo) : 0;
  if (!count) return null;
  return (
    <span className="ml-2 inline-flex items-center justify-center w-5 h-5 bg-red-500 text-white text-xs rounded-full">
      {count}
    </span>
  );
};

// ─── My Products Tab ─────────────────────────────────────────────────────────

const MyProductsTab = ({ products, loading, onToggleStatus, onDelete }) => {
  if (loading) {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="card animate-pulse">
            <div className="aspect-video bg-slate-200"></div>
            <div className="p-4 space-y-3">
              <div className="h-4 bg-slate-200 rounded w-3/4"></div>
              <div className="h-3 bg-slate-200 rounded w-1/2"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 rounded-full mb-4">
          <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-slate-900 mb-2">No Products Listed Yet</h3>
        <p className="text-slate-600 mb-6 max-w-md mx-auto">
          You haven't listed any items for lending. Start sharing your items with fellow students!
        </p>
        <Link to="/give" className="btn-primary inline-block">
          List Your First Item
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-slate-900">
          {products.length} {products.length === 1 ? 'Product' : 'Products'} Listed
        </h3>
        <Link to="/give" className="btn-primary">
          List New Item
        </Link>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onToggleStatus={onToggleStatus}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
};

// ─── Give History Tab ─────────────────────────────────────────────────────────

const statusConfig = {
  PENDING:  { label: 'Pending',         classes: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  ACCEPTED: { label: 'Active / Rented', classes: 'bg-blue-100 text-blue-800 border-blue-200' },
  REJECTED: { label: 'Rejected',        classes: 'bg-red-100 text-red-800 border-red-200' },
  RETURNED: { label: 'Returned',        classes: 'bg-green-100 text-green-800 border-green-200' },
};

const GiveHistoryTab = ({ ownerRegNo, onProductUpdate }) => {
  const [requests, setRequests] = useState([]);
  const [acting, setActing] = useState(null); // id of request being actioned

  const load = useCallback(() => {
    if (!ownerRegNo) return;
    setRequests(rentalStore.byOwner(ownerRegNo));
  }, [ownerRegNo]);

  useEffect(() => { load(); }, [load]);

  const handleAccept = async (request) => {
    setActing(request.id);
    try {
      rentalStore.update(request.id, { status: 'ACCEPTED' });
      productsStore.update(request.productId, { status: 'RENTED' });
      load();
      onProductUpdate?.();
    } finally {
      setActing(null);
    }
  };

  const handleReject = async (request) => {
    setActing(request.id);
    try {
      rentalStore.update(request.id, { status: 'REJECTED' });
      load();
    } finally {
      setActing(null);
    }
  };

  const handleMarkReturned = async (request) => {
    setActing(request.id);
    try {
      rentalStore.update(request.id, { status: 'RETURNED' });
      productsStore.update(request.productId, { status: 'AVAILABLE' });
      load();
      onProductUpdate?.();
    } finally {
      setActing(null);
    }
  };

  if (requests.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 rounded-full mb-4">
          <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-slate-900 mb-2">No Lending History</h3>
        <p className="text-slate-600 max-w-md mx-auto">
          Requests from students who want to borrow your items will appear here.
        </p>
      </div>
    );
  }

  const totalEarned = requests
    .filter((r) => r.status === 'RETURNED' || r.status === 'ACCEPTED')
    .reduce((sum, r) => sum + (r.totalRent || 0), 0);

  const pending = requests.filter((r) => r.status === 'PENDING');

  return (
    <div className="space-y-6">
      {/* Summary row */}
      <div className="flex flex-wrap gap-4">
        <div className="card px-5 py-3 flex items-center space-x-3">
          <span className="text-2xl">📬</span>
          <div>
            <p className="text-xs text-slate-500">Incoming Requests</p>
            <p className="text-xl font-bold text-slate-900">{requests.length}</p>
          </div>
        </div>
        {pending.length > 0 && (
          <div className="card px-5 py-3 flex items-center space-x-3 border-yellow-200 bg-yellow-50">
            <span className="text-2xl">⏳</span>
            <div>
              <p className="text-xs text-yellow-700">Awaiting Your Decision</p>
              <p className="text-xl font-bold text-yellow-900">{pending.length}</p>
            </div>
          </div>
        )}
        <div className="card px-5 py-3 flex items-center space-x-3 border-green-200 bg-green-50">
          <span className="text-2xl">💰</span>
          <div>
            <p className="text-xs text-green-700">Total Earned</p>
            <p className="text-xl font-bold text-green-900">₹{totalEarned.toFixed(0)}</p>
          </div>
        </div>
      </div>

      {/* Request cards */}
      <div className="space-y-4">
        {requests.map((req) => {
          const sc = statusConfig[req.status] || statusConfig.PENDING;
          const isActing = acting === req.id;
          const showContact = req.status === 'ACCEPTED' || req.status === 'RETURNED';

          return (
            <div key={req.id} className="card p-5 space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {req.imageKey && (
                    <img
                      src={req.imageKey}
                      alt={req.productTitle}
                      className="w-14 h-14 object-cover rounded-lg border border-slate-200 flex-shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate">{req.productTitle}</p>
                    <p className="text-sm text-slate-500">
                      {req.startDate} → {req.endDate} · {req.totalDays}d · <span className="font-medium text-slate-700">₹{req.totalRent}</span>
                    </p>
                  </div>
                </div>
                <span className={`flex-shrink-0 px-2 py-1 rounded-full text-xs font-medium border ${sc.classes}`}>
                  {sc.label}
                </span>
              </div>

              {/* Borrower info — always visible to owner */}
              <div className={`rounded-lg p-4 space-y-2 ${showContact ? 'bg-green-50 border border-green-200' : 'bg-slate-50 border border-slate-200'}`}>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  {showContact ? '✅ Borrower — Contact Unlocked' : 'Borrower Request'}
                </p>
                <div className="grid sm:grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-slate-500">Name: </span>
                    <span className="font-medium text-slate-900">{req.borrowerName}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Hostel: </span>
                    <span className="font-medium text-slate-900">{req.borrowerHostel}</span>
                  </div>
                  {showContact ? (
                    <>
                      <div>
                        <span className="text-slate-500">Reg No: </span>
                        <span className="font-medium text-green-800">{req.borrowerRegNo}</span>
                      </div>
                      <div>
                        <span className="text-slate-500">Phone: </span>
                        <span className="font-medium text-green-800">+91 {req.borrowerPhone}</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <span className="text-slate-500">Reg No: </span>
                        <span className="font-medium text-slate-400 italic">Hidden until accepted</span>
                      </div>
                      <div>
                        <span className="text-slate-500">Phone: </span>
                        <span className="font-medium text-slate-400 italic">Hidden until accepted</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Optional message */}
              {req.message && (
                <p className="text-sm text-slate-600 italic border-l-4 border-slate-200 pl-3">
                  "{req.message}"
                </p>
              )}

              {/* Actions */}
              {req.status === 'PENDING' && (
                <div className="flex gap-3 pt-1">
                  <button
                    onClick={() => handleAccept(req)}
                    disabled={isActing}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
                  >
                    {isActing ? '...' : '✓ Accept'}
                  </button>
                  <button
                    onClick={() => handleReject(req)}
                    disabled={isActing}
                    className="flex-1 bg-red-50 hover:bg-red-100 text-red-700 font-medium py-2 px-4 rounded-lg border border-red-200 transition-colors disabled:opacity-50"
                  >
                    {isActing ? '...' : '✕ Reject'}
                  </button>
                </div>
              )}

              {req.status === 'ACCEPTED' && (
                <button
                  onClick={() => handleMarkReturned(req)}
                  disabled={isActing}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
                >
                  {isActing ? 'Updating...' : '📦 Mark as Returned'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ─── Take History Tab ─────────────────────────────────────────────────────────

const TakeHistoryTab = ({ borrowerRegNo }) => {
  const [requests, setRequests] = useState([]);

  const load = useCallback(() => {
    if (!borrowerRegNo) return;
    setRequests(rentalStore.byBorrower(borrowerRegNo));
  }, [borrowerRegNo]);

  useEffect(() => { load(); }, [load]);

  // Poll for status changes (owner may accept/reject in same session)
  useEffect(() => {
    const interval = setInterval(load, 3000);
    return () => clearInterval(interval);
  }, [load]);

  if (requests.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 rounded-full mb-4">
          <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-slate-900 mb-2">No Borrowing History</h3>
        <p className="text-slate-600 max-w-md mx-auto">
          Items you've requested from other students will appear here.
        </p>
        <Link to="/take" className="btn-primary inline-block mt-4">
          Browse Items
        </Link>
      </div>
    );
  }

  const totalSpent = requests
    .filter((r) => r.status === 'RETURNED' || r.status === 'ACCEPTED')
    .reduce((sum, r) => sum + (r.totalRent || 0), 0);

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="flex flex-wrap gap-4">
        <div className="card px-5 py-3 flex items-center space-x-3">
          <span className="text-2xl">🛒</span>
          <div>
            <p className="text-xs text-slate-500">Total Requests</p>
            <p className="text-xl font-bold text-slate-900">{requests.length}</p>
          </div>
        </div>
        <div className="card px-5 py-3 flex items-center space-x-3 border-orange-200 bg-orange-50">
          <span className="text-2xl">💸</span>
          <div>
            <p className="text-xs text-orange-700">Total Spent</p>
            <p className="text-xl font-bold text-orange-900">₹{totalSpent.toFixed(0)}</p>
          </div>
        </div>
      </div>

      {/* Request cards */}
      <div className="space-y-4">
        {requests.map((req) => {
          const sc = statusConfig[req.status] || statusConfig.PENDING;
          const showContact = req.status === 'ACCEPTED' || req.status === 'RETURNED';

          return (
            <div key={req.id} className="card p-5 space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {req.imageKey && (
                    <img
                      src={req.imageKey}
                      alt={req.productTitle}
                      className="w-14 h-14 object-cover rounded-lg border border-slate-200 flex-shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate">{req.productTitle}</p>
                    <p className="text-sm text-slate-500">
                      {req.startDate} → {req.endDate} · {req.totalDays}d · <span className="font-medium text-slate-700">₹{req.totalRent}</span>
                    </p>
                  </div>
                </div>
                <span className={`flex-shrink-0 px-2 py-1 rounded-full text-xs font-medium border ${sc.classes}`}>
                  {sc.label}
                </span>
              </div>

              {/* Owner contact card — unlocks on acceptance */}
              <div className={`rounded-lg p-4 space-y-2 ${showContact ? 'bg-green-50 border border-green-200' : 'bg-slate-50 border border-slate-200'}`}>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  {showContact ? '✅ Owner — Contact Unlocked' : 'Owner Info'}
                </p>
                <div className="grid sm:grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-slate-500">Name: </span>
                    <span className="font-medium text-slate-900">{req.ownerName}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Hostel: </span>
                    <span className="font-medium text-slate-900">{req.ownerHostel}</span>
                  </div>
                  {showContact ? (
                    <>
                      <div>
                        <span className="text-slate-500">Reg No: </span>
                        <span className="font-medium text-green-800">{req.ownerRegNo}</span>
                      </div>
                      <div>
                        <span className="text-slate-500">Phone: </span>
                        <span className="font-medium text-green-800">+91 {req.ownerPhone}</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <span className="text-slate-500">Reg No: </span>
                        <span className="font-medium text-slate-400 italic">Hidden until accepted</span>
                      </div>
                      <div>
                        <span className="text-slate-500">Phone: </span>
                        <span className="font-medium text-slate-400 italic">Hidden until accepted</span>
                      </div>
                    </>
                  )}
                </div>

                {showContact && (
                  <div className="mt-3 pt-3 border-t border-green-200">
                    <p className="text-xs font-semibold text-green-700 mb-2">📋 Verified Student ID Card</p>
                    <div className="bg-white rounded-lg border border-green-300 p-3 flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-700 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-bold">{req.ownerName.charAt(0)}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 text-sm">{req.ownerName}</p>
                        <p className="text-xs text-slate-600">{req.ownerRegNo} · {req.ownerHostel}</p>
                        <p className="text-xs text-green-700 font-medium">✓ Verified LPU Student</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {req.message && (
                <p className="text-sm text-slate-600 italic border-l-4 border-slate-200 pl-3">
                  Your note: "{req.message}"
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProfileTabs;
