/**
 * UniMark localStorage persistence layer.
 * Mirrors the DynamoDB schema so the same data model works
 * both in local preview and when Amplify DataStore is wired up.
 */

const KEYS = {
  PRODUCTS: 'unimark_products',
  RENTAL_REQUESTS: 'unimark_rental_requests',
};

// ─── helpers ────────────────────────────────────────────────────────────────

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch {
    return [];
  }
};

const write = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

const uid = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

// ─── Products ────────────────────────────────────────────────────────────────

export const productsStore = {
  list: () => read(KEYS.PRODUCTS),

  get: (id) => read(KEYS.PRODUCTS).find((p) => p.id === id) || null,

  create: (data) => {
    const products = read(KEYS.PRODUCTS);
    const product = {
      ...data,
      id: uid(),
      status: data.status || 'AVAILABLE',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    products.push(product);
    write(KEYS.PRODUCTS, products);
    return product;
  },

  update: (id, patch) => {
    const products = read(KEYS.PRODUCTS);
    const idx = products.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Product not found');
    products[idx] = { ...products[idx], ...patch, updatedAt: new Date().toISOString() };
    write(KEYS.PRODUCTS, products);
    return products[idx];
  },

  delete: (id) => {
    const products = read(KEYS.PRODUCTS).filter((p) => p.id !== id);
    write(KEYS.PRODUCTS, products);
  },

  /** Products listed by this user */
  byOwner: (ownerRegNo) =>
    read(KEYS.PRODUCTS).filter((p) => p.ownerRegNo === ownerRegNo),

  /** All AVAILABLE products NOT owned by this user */
  marketplace: (currentUserRegNo) =>
    read(KEYS.PRODUCTS).filter(
      (p) => p.status === 'AVAILABLE' && p.ownerRegNo !== currentUserRegNo
    ),
};

// ─── Rental Requests ─────────────────────────────────────────────────────────

export const rentalStore = {
  list: () => read(KEYS.RENTAL_REQUESTS),

  get: (id) => read(KEYS.RENTAL_REQUESTS).find((r) => r.id === id) || null,

  create: (data) => {
    const requests = read(KEYS.RENTAL_REQUESTS);
    const request = {
      ...data,
      id: uid(),
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    requests.push(request);
    write(KEYS.RENTAL_REQUESTS, requests);
    return request;
  },

  update: (id, patch) => {
    const requests = read(KEYS.RENTAL_REQUESTS);
    const idx = requests.findIndex((r) => r.id === id);
    if (idx === -1) throw new Error('Request not found');
    requests[idx] = { ...requests[idx], ...patch, updatedAt: new Date().toISOString() };
    write(KEYS.RENTAL_REQUESTS, requests);
    return requests[idx];
  },

  /** Requests where current user is the borrower */
  byBorrower: (borrowerRegNo) =>
    read(KEYS.RENTAL_REQUESTS)
      .filter((r) => r.borrowerRegNo === borrowerRegNo)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),

  /** Requests incoming for products owned by current user */
  byOwner: (ownerRegNo) =>
    read(KEYS.RENTAL_REQUESTS)
      .filter((r) => r.ownerRegNo === ownerRegNo)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),

  /** Count of PENDING incoming requests for a given owner */
  pendingCountForOwner: (ownerRegNo) =>
    read(KEYS.RENTAL_REQUESTS).filter(
      (r) => r.ownerRegNo === ownerRegNo && r.status === 'PENDING'
    ).length,
};
