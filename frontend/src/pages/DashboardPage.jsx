import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Database,
  DollarSign,
  Download,
  Edit3,
  Flame,
  Inbox,
  Layout,
  Mail,
  Package,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Send,
  ShoppingBag,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  isFirebaseStorageConfigured,
  uploadProductImageToFirebase,
} from '../config/firebase.js';
import { apiRequest } from '../services/api.js';
import { selectUser } from '../store/slices/authSlice.js';
import {
  changeDashboardOrderStatus,
  deleteDashboardProduct,
  fetchDashboardBundle,
  restoreDatabaseData,
  saveDashboardProduct,
  selectDashboard,
  sendDashboardTestEmail,
  toggleDashboardUserRole,
} from '../store/slices/dashboardSlice.js';
import {
  fetchStorefront,
  selectStorefront,
  updateStorefrontConfig,
} from '../store/slices/storefrontSlice.js';
import { notify } from '../store/slices/uiSlice.js';
import { attachDialogEnhancements, closeTopLayer } from '../utils/formAriaSync.js';
import { formatCurrency, formatDate } from '../utils/format.js';

const EMPTY_PRODUCT = {
  name: '',
  sku: '',
  brand: '',
  category: 'Electronics',
  color: 'Black',
  price: '',
  compareAtPrice: '',
  stock: '15',
  image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
  description: '',
  featured: false,
  isNewArrival: true,
  isFlashDeal: false,
  tags: '',
};

const STATUS_BADGE = {
  Processing: 'badge-slate',
  Shipped: 'badge-amber',
  Delivered: 'badge-green',
  Cancelled: 'badge-red',
};

const STATUS_COLORS = {
  Processing: '#262626',
  Shipped: '#a16207',
  Delivered: '#15803d',
  Cancelled: '#b91c1c',
};

function OrderStatusDonut({ breakdown = [], totalOrders = 0 }) {
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex flex-wrap items-center gap-5">
      <svg width="128" height="128" viewBox="0 0 128 128" role="img" aria-label="Order status chart">
        <circle cx="64" cy="64" r={radius} fill="none" stroke="var(--bg-soft)" strokeWidth="14" />
        {breakdown.map((seg) => {
          const ratio = totalOrders > 0 ? seg.count / totalOrders : 0;
          const dash = ratio * circumference;
          const currentOffset = offset;
          offset += dash;
          return (
            <circle
              key={seg.status}
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke={STATUS_COLORS[seg.status] || '#6b7280'}
              strokeWidth="14"
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-currentOffset}
              transform="rotate(-90 64 64)"
            />
          );
        })}
        <text x="64" y="61" textAnchor="middle" fill="var(--ink-strong)" fontSize="19" fontWeight="700" fontFamily="var(--font-mono)">
          {totalOrders}
        </text>
        <text x="64" y="77" textAnchor="middle" fill="var(--ink-subtle)" fontSize="9" fontWeight="600">
          ORDERS
        </text>
      </svg>

      <div className="grid min-w-[130px] flex-1 gap-2">
        {breakdown.map((seg) => (
          <div key={seg.status} className="flex items-center justify-between text-sm">
            <span className="inline-flex items-center gap-2">
              <span className="size-2.5 rounded-full" style={{ background: STATUS_COLORS[seg.status] || '#6b7280' }} />
              <span>{seg.status}</span>
            </span>
            <strong className="mono">{seg.count}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const storefront = useSelector(selectStorefront);
  const { stats: dashboard, products, orders, users, database, loading, restoring, error } =
    useSelector(selectDashboard);

  const [activeTab, setActiveTab] = useState('overview');
  const [productQuery, setProductQuery] = useState('');
  const [exportingDb, setExportingDb] = useState(false);

  const productDialogRef = useRef(null);
  const deleteDialogRef = useRef(null);
  const restoreDialogRef = useRef(null);

  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);

  // Dynamic Storefront CMS state
  const [cmsDraft, setCmsDraft] = useState(null);
  const [savingCms, setSavingCms] = useState(false);

  // Contact messages & newsletter subscribers
  const [inquiries, setInquiries] = useState({ messages: [], subscribers: [] });

  // Mailer test
  const [testEmailTo, setTestEmailTo] = useState(user?.email || '');
  const [sendingEmail, setSendingEmail] = useState(false);

  useEffect(() => {
    dispatch(fetchDashboardBundle());
    dispatch(fetchStorefront());
    apiRequest('/storefront/inquiries')
      .then((res) => setInquiries({ messages: res.messages || [], subscribers: res.subscribers || [] }))
      .catch(() => {});
  }, [dispatch]);

  useEffect(() => {
    if (storefront && !cmsDraft) {
      setCmsDraft(structuredClone(storefront));
    }
  }, [storefront, cmsDraft]);

  useEffect(() => {
    const cleanA = attachDialogEnhancements(productDialogRef.current);
    const cleanB = attachDialogEnhancements(deleteDialogRef.current);
    const cleanC = attachDialogEnhancements(restoreDialogRef.current);
    return () => {
      cleanA();
      cleanB();
      cleanC();
    };
  }, []);

  const openCreateProduct = () => {
    setEditingProduct(null);
    setProductForm(EMPTY_PRODUCT);
    setUploadProgress(null);
    productDialogRef.current?.showModal();
  };

  const openEditProduct = (product) => {
    setEditingProduct(product);
    setUploadProgress(null);
    setProductForm({
      name: product.name || '',
      sku: product.sku || '',
      brand: product.brand || '',
      category: product.category || 'Electronics',
      color: product.color || 'Black',
      price: String(product.price ?? ''),
      compareAtPrice: product.compareAtPrice ? String(product.compareAtPrice) : '',
      stock: String(product.stock ?? 0),
      image: product.image || '',
      description: product.description || '',
      featured: Boolean(product.featured),
      isNewArrival: Boolean(product.isNewArrival),
      isFlashDeal: Boolean(product.isFlashDeal),
      tags: Array.isArray(product.tags) ? product.tags.join(', ') : '',
    });
    productDialogRef.current?.showModal();
  };

  const closeProductDialog = () => closeTopLayer(productDialogRef.current);

  const handleFirebaseImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadProgress(1);
    try {
      const downloadUrl = await uploadProductImageToFirebase(file, (pct) => setUploadProgress(pct));
      setProductForm((prev) => ({ ...prev, image: downloadUrl }));
      dispatch(notify('Image uploaded to Firebase Storage!'));
    } catch (err) {
      dispatch(notify(err.message));
    } finally {
      setUploadProgress(null);
      e.target.value = '';
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    const payload = {
      ...productForm,
      price: Number(productForm.price),
      compareAtPrice: productForm.compareAtPrice ? Number(productForm.compareAtPrice) : null,
      stock: Number(productForm.stock),
    };
    const action = await dispatch(
      saveDashboardProduct({ editingId: editingProduct?._id || null, payload })
    );
    setSavingProduct(false);
    if (saveDashboardProduct.fulfilled.match(action)) closeProductDialog();
  };

  const promptDeleteProduct = (product) => {
    setProductToDelete(product);
    deleteDialogRef.current?.showModal();
  };

  const handleDeleteDialogClose = async () => {
    const dialog = deleteDialogRef.current;
    if (!dialog) return;
    const choice = dialog.returnValue;
    dialog.returnValue = '';
    if (choice === 'delete' && productToDelete) {
      await dispatch(deleteDashboardProduct(productToDelete._id));
    }
    setProductToDelete(null);
  };

  const handleSaveCms = async (e) => {
    e.preventDefault();
    if (!cmsDraft) return;
    setSavingCms(true);
    await dispatch(
      updateStorefrontConfig({
        storeName: cmsDraft.storeName,
        tagline: cmsDraft.tagline,
        heroSlides: cmsDraft.heroSlides,
        saleCards: cmsDraft.saleCards,
        productOfTheYear: cmsDraft.productOfTheYear,
      })
    );
    setSavingCms(false);
  };

  const handleSendTestEmail = async (e) => {
    e.preventDefault();
    setSendingEmail(true);
    await dispatch(sendDashboardTestEmail(testEmailTo));
    setSendingEmail(false);
  };

  const handleRestoreDatabase = async (mode) => {
    const action = await dispatch(restoreDatabaseData(mode));
    if (restoreDatabaseData.fulfilled.match(action)) {
      setCmsDraft(null);
      apiRequest('/storefront/inquiries')
        .then((res) => setInquiries({ messages: res.messages || [], subscribers: res.subscribers || [] }))
        .catch(() => {});
    }
  };

  const handleRestoreDialogClose = async () => {
    const dialog = restoreDialogRef.current;
    if (!dialog) return;
    const choice = dialog.returnValue;
    dialog.returnValue = '';
    if (choice === 'restore') {
      await handleRestoreDatabase('reset');
    }
  };

  const handleExportSnapshot = async () => {
    setExportingDb(true);
    try {
      const snapshot = await apiRequest('/dashboard/export');
      const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `novacart-mongodb-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      dispatch(notify(`Exported ${snapshot.counts?.products || 0} products & live MongoDB collections as JSON.`));
    } catch (err) {
      dispatch(notify(err.message));
    } finally {
      setExportingDb(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    const q = productQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q)
    );
  });

  const maxCategoryCount = Math.max(1, ...(dashboard?.categoryBreakdown || []).map((c) => c.count));

  return (
    <div className="container dashboard-layout">
      <aside className="card dashboard-sidebar" aria-label="Dashboard sections">
        <button type="button" className={`sidebar-tab${activeTab === 'overview' ? ' active' : ''}`} onClick={() => setActiveTab('overview')}>
          <BarChart3 size={16} /> <span>Overview</span>
        </button>
        <button type="button" className={`sidebar-tab${activeTab === 'products' ? ' active' : ''}`} onClick={() => setActiveTab('products')}>
          <Package size={16} /> <span>Products ({products.length})</span>
        </button>
        <button type="button" className={`sidebar-tab${activeTab === 'orders' ? ' active' : ''}`} onClick={() => setActiveTab('orders')}>
          <ShoppingBag size={16} /> <span>Orders ({orders.length})</span>
        </button>
        <button type="button" className={`sidebar-tab${activeTab === 'cms' ? ' active' : ''}`} onClick={() => setActiveTab('cms')}>
          <Layout size={16} /> <span>Storefront CMS</span>
        </button>
        <button type="button" className={`sidebar-tab${activeTab === 'inbox' ? ' active' : ''}`} onClick={() => setActiveTab('inbox')}>
          <Inbox size={16} /> <span>Inbox ({inquiries.messages.length})</span>
        </button>
        <button type="button" className={`sidebar-tab${activeTab === 'users' ? ' active' : ''}`} onClick={() => setActiveTab('users')}>
          <Users size={16} /> <span>Users ({users.length})</span>
        </button>
        <button type="button" className={`sidebar-tab${activeTab === 'mailer' ? ' active' : ''}`} onClick={() => setActiveTab('mailer')}>
          <Mail size={16} /> <span>Email Service</span>
        </button>
        <button type="button" className={`sidebar-tab${activeTab === 'database' ? ' active' : ''}`} onClick={() => setActiveTab('database')}>
          <Database size={16} /> <span>MongoDB &amp; Restore</span>
        </button>
      </aside>

      <div className="grid gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="editorial-kicker mb-1">Admin Control Center</span>
            <h1 className="font-serif text-3xl font-medium">Store Dashboard</h1>
            <p className="mb-0 mt-1 text-sm text-ink-muted">
              Dynamically control your storefront banners, inventory, orders, customer inbox, and emails.
            </p>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={openCreateProduct}>
            <Plus size={16} />
            <span>Add Product</span>
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {loading && !dashboard && <p className="text-sm text-ink-subtle">Loading analytics...</p>}

        {dashboard && activeTab === 'overview' && (
          <>
            <div className="kpi-grid">
              <div className="card kpi-card">
                <div className="kpi-label"><span>Total Revenue</span><DollarSign size={15} className="text-bronze" /></div>
                <div className="kpi-value">{formatCurrency(dashboard.stats.totalRevenue)}</div>
                <span className="text-xs text-ink-subtle">Avg order {formatCurrency(dashboard.stats.avgOrderValue)}</span>
              </div>
              <div className="card kpi-card">
                <div className="kpi-label"><span>Orders</span><ShoppingBag size={15} className="text-bronze" /></div>
                <div className="kpi-value">{dashboard.stats.totalOrders}</div>
                <span className="text-xs text-ink-subtle">Total placed orders</span>
              </div>
              <div className="card kpi-card">
                <div className="kpi-label"><span>Products</span><Package size={15} className="text-bronze" /></div>
                <div className="kpi-value">{dashboard.stats.totalProducts}</div>
                <span className="text-xs text-warning">{dashboard.stats.lowStockCount} low stock</span>
              </div>
              <div className="card kpi-card">
                <div className="kpi-label"><span>Users &amp; Subscribers</span><Users size={15} className="text-bronze" /></div>
                <div className="kpi-value">{dashboard.stats.totalUsers}</div>
                <span className="text-xs text-ink-subtle">{inquiries.subscribers.length} newsletter subscribers</span>
              </div>
            </div>

            <div className="analytics-grid">
              <div className="card card-pad grid gap-3.5">
                <h2 className="font-serif text-xl font-medium">Order Fulfillment</h2>
                <OrderStatusDonut breakdown={dashboard.orderStatusBreakdown} totalOrders={dashboard.stats.totalOrders} />
              </div>

              <div className="card card-pad grid gap-3.5">
                <h2 className="font-serif text-xl font-medium">Inventory by Category</h2>
                {dashboard.categoryBreakdown.map((cat) => (
                  <div key={cat.category} className="bar-row">
                    <div className="flex justify-between text-sm">
                      <strong>{cat.category}</strong>
                      <span className="mono text-ink-subtle">{cat.count} SKUs · {cat.totalStock} units</span>
                    </div>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${Math.round((cat.count / maxCategoryCount) * 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="card card-pad grid content-start gap-3">
                <h2 className="flex items-center gap-2 font-serif text-xl font-medium">
                  <AlertTriangle size={16} className="text-warning" /> Low Stock Alerts
                </h2>
                {dashboard.lowStockProducts.map((p) => (
                  <div key={p._id} className="flex items-center justify-between border-b border-line pb-2 last:border-b-0 last:pb-0">
                    <div>
                      <div className="text-sm font-semibold">{p.name}</div>
                      <div className="mono text-xs text-ink-subtle">{p.sku}</div>
                    </div>
                    <span className={`badge ${p.stock <= 5 ? 'badge-red' : 'badge-amber'}`}>{p.stock} left</span>
                  </div>
                ))}
              </div>
            </div>

            <div tabIndex={0} role="region" aria-labelledby="recent-orders-caption" className="table-wrapper">
              <table className="data-table" style={{ '--label-2': '"Customer"', '--label-3': '"Date"', '--label-4': '"Status"', '--label-5': '"Total"' }}>
                <caption id="recent-orders-caption">Recent Orders</caption>
                <thead>
                  <tr>
                    <th scope="col">Order #</th>
                    <th scope="col">Customer</th>
                    <th scope="col">Date</th>
                    <th scope="col">Status</th>
                    <th scope="col">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboard.recentOrders.map((order) => (
                    <tr key={order._id}>
                      <th scope="row" className="mono">{order.orderNumber}</th>
                      <td>{order.user?.name || order.shippingAddress?.fullName}</td>
                      <td>{formatDate(order.createdAt)}</td>
                      <td><span className={`badge ${STATUS_BADGE[order.status] || 'badge-slate'}`}>{order.status}</span></td>
                      <td><strong className="mono">{formatCurrency(order.total)}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === 'products' && (
          <>
            <input
              type="search"
              className="input max-w-[380px]"
              placeholder="Filter products by name, SKU, brand, or category..."
              aria-label="Filter inventory products"
              value={productQuery}
              onChange={(e) => setProductQuery(e.target.value)}
            />
            <div tabIndex={0} role="region" aria-labelledby="products-table-caption" className="table-wrapper">
              <table className="data-table" style={{ '--label-2': '"SKU"', '--label-3': '"Category"', '--label-4': '"Price"', '--label-5': '"Stock"', '--label-6': '"Actions"' }}>
                <caption id="products-table-caption">Products Inventory ({filteredProducts.length})</caption>
                <thead>
                  <tr>
                    <th scope="col">Product</th>
                    <th scope="col">SKU</th>
                    <th scope="col">Category</th>
                    <th scope="col">Price</th>
                    <th scope="col">Stock</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product) => (
                    <tr key={product._id}>
                      <th scope="row">
                        <div className="flex items-center gap-3">
                          <img src={product.image} alt="" className="h-9 w-11 shrink-0 rounded-xs object-cover" />
                          <div>
                            <div>{product.name}</div>
                            <div className="text-xs font-normal text-ink-subtle">
                              {product.brand} · {product.color || 'Black'}
                            </div>
                          </div>
                        </div>
                      </th>
                      <td><code>{product.sku}</code></td>
                      <td><span className="badge badge-slate">{product.category}</span></td>
                      <td><strong className="mono">{formatCurrency(product.price)}</strong></td>
                      <td>
                        <span className={`badge ${product.stock <= 0 ? 'badge-red' : product.stock <= 10 ? 'badge-amber' : 'badge-green'}`}>
                          {product.stock}
                        </span>
                      </td>
                      <td>
                        <div className="inline-flex gap-1.5">
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEditProduct(product)}>
                            <Edit3 size={14} /> Edit
                          </button>
                          <button type="button" className="btn btn-ghost btn-sm text-danger" onClick={() => promptDeleteProduct(product)} aria-label={`Delete ${product.name}`}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === 'orders' && (
          <div tabIndex={0} role="region" aria-labelledby="orders-table-caption" className="table-wrapper">
            <table className="data-table" style={{ '--label-2': '"Customer"', '--label-3': '"Items"', '--label-4': '"Total"', '--label-5': '"Date"', '--label-6': '"Status"' }}>
              <caption id="orders-table-caption">All Orders ({orders.length})</caption>
              <thead>
                <tr>
                  <th scope="col">Order #</th>
                  <th scope="col">Customer</th>
                  <th scope="col">Items</th>
                  <th scope="col">Total</th>
                  <th scope="col">Date</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>
                    <th scope="row" className="mono">{order.orderNumber}</th>
                    <td>
                      <div>{order.user?.name || order.shippingAddress?.fullName}</div>
                      <div className="text-xs text-ink-subtle">{order.user?.email}</div>
                    </td>
                    <td>{order.items.reduce((sum, i) => sum + i.quantity, 0)} items</td>
                    <td><strong className="mono">{formatCurrency(order.total)}</strong></td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>
                      <select
                        aria-label={`Status for order ${order.orderNumber}`}
                        className="select min-w-[130px] px-2.5 py-1.5 text-sm"
                        value={order.status}
                        onChange={(e) => dispatch(changeDashboardOrderStatus({ orderId: order._id, status: e.target.value }))}
                      >
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Dynamic Storefront CMS Editor */}
        {activeTab === 'cms' && cmsDraft && (
          <form onSubmit={handleSaveCms} className="card card-pad grid gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-medium">Live Storefront CMS</h2>
                <p className="mb-0 mt-1 text-sm text-ink-muted">
                  Changes saved here update MongoDB and immediately reflect across the homepage, header, and footer.
                </p>
              </div>
              <button type="submit" className="btn btn-primary btn-sm" disabled={savingCms}>
                <Save size={15} /> {savingCms ? 'Saving...' : 'Publish Changes'}
              </button>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="cms-name">Store Wordmark</label>
                <input
                  id="cms-name"
                  className="input"
                  value={cmsDraft.storeName}
                  onChange={(e) => setCmsDraft({ ...cmsDraft, storeName: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="cms-tagline">Brand Tagline</label>
                <input
                  id="cms-tagline"
                  className="input"
                  value={cmsDraft.tagline}
                  onChange={(e) => setCmsDraft({ ...cmsDraft, tagline: e.target.value })}
                />
              </div>
            </div>

            {(cmsDraft.heroSlides || []).map((slide, idx) => (
              <div key={idx} className="grid gap-3.5 rounded-xs border border-line bg-canvas-soft p-4">
                <strong className="text-sm">Hero Banner Slide 0{idx + 1}</strong>
                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor={`cms-h-${idx}-title`}>Headline</label>
                    <input
                      id={`cms-h-${idx}-title`}
                      className="input"
                      value={slide.title}
                      onChange={(e) => {
                        const slides = [...cmsDraft.heroSlides];
                        slides[idx] = { ...slides[idx], title: e.target.value };
                        setCmsDraft({ ...cmsDraft, heroSlides: slides });
                      }}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor={`cms-h-${idx}-img`}>Hero Image URL</label>
                    <input
                      id={`cms-h-${idx}-img`}
                      className="input"
                      value={slide.image}
                      onChange={(e) => {
                        const slides = [...cmsDraft.heroSlides];
                        slides[idx] = { ...slides[idx], image: e.target.value };
                        setCmsDraft({ ...cmsDraft, heroSlides: slides });
                      }}
                    />
                  </div>
                </div>
                <div className="field">
                  <label htmlFor={`cms-h-${idx}-sub`}>Subtitle</label>
                  <textarea
                    id={`cms-h-${idx}-sub`}
                    rows={2}
                    className="textarea"
                    value={slide.subtitle}
                    onChange={(e) => {
                      const slides = [...cmsDraft.heroSlides];
                      slides[idx] = { ...slides[idx], subtitle: e.target.value };
                      setCmsDraft({ ...cmsDraft, heroSlides: slides });
                    }}
                  />
                </div>
              </div>
            ))}

            {(cmsDraft.saleCards || []).length > 0 && (
              <div className="grid gap-3.5 rounded-xs border border-line bg-canvas-soft p-4">
                <strong className="text-sm">Sale Bento Cards (3 Promo Tiles)</strong>
                {cmsDraft.saleCards.map((card, idx) => (
                  <div key={idx} className={`form-grid-2 ${idx > 0 ? 'border-t border-line pt-2.5' : ''}`}>
                    <div className="field">
                      <label htmlFor={`cms-sale-${idx}-title`}>Card {idx + 1} Title</label>
                      <input
                        id={`cms-sale-${idx}-title`}
                        className="input"
                        value={card.title}
                        onChange={(e) => {
                          const cards = [...cmsDraft.saleCards];
                          cards[idx] = { ...cards[idx], title: e.target.value };
                          setCmsDraft({ ...cmsDraft, saleCards: cards });
                        }}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor={`cms-sale-${idx}-disc`}>Discount Label</label>
                      <input
                        id={`cms-sale-${idx}-disc`}
                        className="input"
                        value={card.discountText}
                        onChange={(e) => {
                          const cards = [...cmsDraft.saleCards];
                          cards[idx] = { ...cards[idx], discountText: e.target.value };
                          setCmsDraft({ ...cmsDraft, saleCards: cards });
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {cmsDraft.productOfTheYear && (
              <div className="grid gap-3.5 rounded-xs border border-line bg-canvas-soft p-4">
                <strong className="text-sm">Product of the Year Spotlight</strong>
                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="cms-poty-title">Title</label>
                    <input
                      id="cms-poty-title"
                      className="input"
                      value={cmsDraft.productOfTheYear.title}
                      onChange={(e) =>
                        setCmsDraft({
                          ...cmsDraft,
                          productOfTheYear: { ...cmsDraft.productOfTheYear, title: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="cms-poty-link">CTA Route</label>
                    <input
                      id="cms-poty-link"
                      className="input"
                      value={cmsDraft.productOfTheYear.ctaLink}
                      onChange={(e) =>
                        setCmsDraft({
                          ...cmsDraft,
                          productOfTheYear: { ...cmsDraft.productOfTheYear, ctaLink: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="cms-poty-desc">Description</label>
                  <textarea
                    id="cms-poty-desc"
                    rows={2}
                    className="textarea"
                    value={cmsDraft.productOfTheYear.description}
                    onChange={(e) =>
                      setCmsDraft({
                        ...cmsDraft,
                        productOfTheYear: { ...cmsDraft.productOfTheYear, description: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
            )}
          </form>
        )}

        {/* Customer Contact Messages & Newsletter Subscribers */}
        {activeTab === 'inbox' && (
          <div className="grid gap-5">
            <div className="card card-pad grid gap-3.5">
              <h2 className="font-serif text-xl font-medium">Contact Inquiries ({inquiries.messages.length})</h2>
              {inquiries.messages.length === 0 ? (
                <p className="m-0 text-sm text-ink-muted">No contact messages yet.</p>
              ) : (
                inquiries.messages.map((m) => (
                  <div key={m._id} className="grid gap-1 border-b border-line pb-3 last:border-b-0 last:pb-0">
                    <div className="flex justify-between text-sm">
                      <strong>{m.name} ({m.email})</strong>
                      <span className="text-ink-subtle">{formatDate(m.createdAt)}</span>
                    </div>
                    <p className="m-0 text-sm text-ink-muted">{m.message}</p>
                  </div>
                ))
              )}
            </div>

            <div className="card card-pad grid gap-3">
              <h2 className="font-serif text-xl font-medium">Newsletter Subscribers ({inquiries.subscribers.length})</h2>
              {inquiries.subscribers.length === 0 ? (
                <p className="m-0 text-sm text-ink-muted">No subscribers yet.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {inquiries.subscribers.map((s) => (
                    <span key={s._id} className="badge badge-slate mono">{s.email}</span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div tabIndex={0} role="region" aria-labelledby="users-table-caption" className="table-wrapper">
            <table className="data-table" style={{ '--label-2': '"Email"', '--label-3': '"Provider"', '--label-4': '"Verified"', '--label-5': '"Role"', '--label-6': '"Action"' }}>
              <caption id="users-table-caption">Registered Users ({users.length})</caption>
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Email</th>
                  <th scope="col">Provider</th>
                  <th scope="col">Verified</th>
                  <th scope="col">Role</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <th scope="row">{u.name}</th>
                    <td className="mono">{u.email}</td>
                    <td><span className="badge badge-slate">{u.authProvider}</span></td>
                    <td><span className={`badge ${u.isEmailVerified ? 'badge-green' : 'badge-amber'}`}>{u.isEmailVerified ? 'Verified' : 'Pending'}</span></td>
                    <td><span className={`badge ${u.role === 'admin' ? 'badge-prime' : 'badge-slate'}`}>{u.role}</span></td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={u.id === user.id}
                        onClick={() => dispatch(toggleDashboardUserRole({ userId: u.id, role: u.role === 'admin' ? 'user' : 'admin' }))}
                      >
                        Make {u.role === 'admin' ? 'User' : 'Admin'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'mailer' && dashboard && (
          <div className="grid gap-5">
            <div className="card card-pad grid gap-4">
              <div className="flex flex-wrap justify-between gap-2">
                <h2 className="font-serif text-xl font-medium">Email Delivery Diagnostics (Nodemailer)</h2>
                <span className={`badge ${dashboard.mailer.smtpConfigured ? 'badge-green' : 'badge-slate'}`}>
                  Transport: {dashboard.mailer.mode}
                </span>
              </div>
              <form onSubmit={handleSendTestEmail} className="flex flex-wrap gap-3">
                <input
                  type="email"
                  required
                  className="input max-w-[320px]"
                  placeholder="recipient@example.com"
                  aria-label="Test email recipient"
                  value={testEmailTo}
                  onChange={(e) => setTestEmailTo(e.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-sm" disabled={sendingEmail}>
                  <Send size={14} /> {sendingEmail ? 'Sending...' : 'Send Test Email'}
                </button>
              </form>
            </div>

            <div className="card card-pad grid gap-3">
              <h2 className="font-serif text-xl font-medium">Recent Dispatched Emails</h2>
              {dashboard.mailer.recentEmails.length === 0 ? (
                <p className="m-0 text-sm text-ink-muted">No emails dispatched yet in this session.</p>
              ) : (
                dashboard.mailer.recentEmails.map((entry, idx) => (
                  <div key={`${entry.messageId}-${idx}`} className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5 text-sm last:border-b-0 last:pb-0">
                    <div>
                      <strong>{entry.subject}</strong>
                      <div className="text-xs text-ink-subtle">To: {entry.to} · {entry.mode}</div>
                    </div>
                    {entry.previewUrl && (
                      <a href={entry.previewUrl} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                        Open Preview
                      </a>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'database' && (
          <div className="grid gap-5">
            <div className="card card-pad grid gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl font-medium">MongoDB Atlas Connection</h2>
                  <p className="mb-0 mt-1 text-sm text-ink-muted">
                    Live backend database state, collection counts, one-click restore, and JSON snapshot backup.
                  </p>
                </div>
                <span className={`badge ${database?.connected ? 'badge-green' : 'badge-red'}`}>
                  <CheckCircle2 size={13} />
                  {database?.connected ? `Connected (${database.name})` : 'Disconnected'}
                </span>
              </div>

              <div className="grid gap-3 rounded-xs border border-line bg-canvas-soft p-4 text-sm sm:grid-cols-3">
                <div>
                  <div className="text-xs uppercase tracking-wider text-ink-subtle">Cluster Host</div>
                  <div className="mono mt-0.5 truncate font-semibold text-ink-strong" title={database?.host}>
                    {database?.host || 'Connecting...'}
                  </div>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wider text-ink-subtle">Database Name</div>
                  <div className="mono mt-0.5 font-semibold text-ink-strong">
                    {database?.name || 'novacart'}
                  </div>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wider text-ink-subtle">Connection State</div>
                  <div className="mono mt-0.5 font-semibold capitalize text-success">
                    {database?.state || 'connected'}
                  </div>
                </div>
              </div>

              {database?.collections && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                  {[
                    ['Products', database.collections.products],
                    ['Users', database.collections.users],
                    ['Orders', database.collections.orders],
                    ['Storefront CMS', database.collections.storefront],
                    ['Subscribers', database.collections.subscribers],
                    ['Messages', database.collections.messages],
                  ].map(([label, count]) => (
                    <div key={label} className="rounded-xs border border-line bg-surface p-3.5 text-center">
                      <div className="mono text-2xl font-bold text-ink-strong">{count}</div>
                      <div className="mt-0.5 text-xs text-ink-subtle">{label}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card card-pad grid gap-4">
              <div>
                <h2 className="font-serif text-2xl font-medium">Restore &amp; Export Backend Data</h2>
                <p className="mb-0 mt-1 text-sm text-ink-muted">
                  Sync missing catalog products and default records into MongoDB, perform a full factory restore, or export all collections directly from the backend.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={restoring}
                  onClick={() => handleRestoreDatabase('sync')}
                >
                  <RefreshCw size={15} />
                  <span>{restoring ? 'Restoring...' : 'Sync & Restore Missing Data'}</span>
                </button>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={restoring}
                  onClick={() => restoreDialogRef.current?.showModal()}
                >
                  <RotateCcw size={15} />
                  <span>Full Factory Restore (164 Items + CMS)</span>
                </button>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={exportingDb}
                  onClick={handleExportSnapshot}
                >
                  <Download size={15} />
                  <span>{exportingDb ? 'Exporting...' : 'Download MongoDB JSON Backup'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Create / Edit Product Modal */}
      <dialog ref={productDialogRef} className="native-dialog" aria-labelledby="product-dialog-title" closedby="any">
        <div className="dialog-header">
          <h1 id="product-dialog-title">{editingProduct ? 'Edit Product' : 'Add New Product'}</h1>
          <button type="button" className="icon-btn" onClick={closeProductDialog} aria-label="Close dialog">
            <X size={17} />
          </button>
        </div>

        <form onSubmit={handleSaveProduct}>
          <div className="dialog-body">
            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="prod-name">Product Name</label>
                <input id="prod-name" required autoFocus className="input" value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="prod-sku">SKU</label>
                <input id="prod-sku" required className="input" placeholder="ELC-501" value={productForm.sku} onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })} />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="prod-brand">Brand</label>
                <input id="prod-brand" required className="input" value={productForm.brand} onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="prod-category">Category</label>
                <select id="prod-category" className="select" value={productForm.category} onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}>
                  <option value="Electronics">Electronics</option>
                  <option value="Fashion">Fashion</option>
                  <option value="Home & Kitchen">Home &amp; Kitchen</option>
                  <option value="Wearables">Wearables</option>
                  <option value="Beauty & Care">Beauty &amp; Care</option>
                  <option value="Sports & Fitness">Sports &amp; Fitness</option>
                  <option value="Accessories">Accessories</option>
                </select>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="prod-price">Price ($)</label>
                <input id="prod-price" type="number" step="0.01" min="0" required className="input" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="prod-compare">Compare-At Price ($ optional)</label>
                <input id="prod-compare" type="number" step="0.01" min="0" className="input" value={productForm.compareAtPrice} onChange={(e) => setProductForm({ ...productForm, compareAtPrice: e.target.value })} />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="prod-stock">Stock Quantity</label>
                <input id="prod-stock" type="number" min="0" required className="input" value={productForm.stock} onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="prod-color">Color</label>
                <select id="prod-color" className="select" value={productForm.color} onChange={(e) => setProductForm({ ...productForm, color: e.target.value })}>
                  <option value="Black">Black</option>
                  <option value="White">White</option>
                  <option value="Silver">Silver</option>
                  <option value="Navy">Navy</option>
                  <option value="Sand">Sand</option>
                  <option value="Graphite">Graphite</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="prod-image">Product Image (URL or Firebase Upload)</label>
              <div className="flex flex-wrap items-center gap-2.5">
                {productForm.image && (
                  <img src={productForm.image} alt="Preview" className="h-9 w-12 rounded-xs border border-line object-cover" />
                )}
                <input id="prod-image" type="url" required className="input min-w-[190px] flex-1" value={productForm.image} onChange={(e) => setProductForm({ ...productForm, image: e.target.value })} />
                <label className="btn btn-secondary btn-sm cursor-pointer">
                  {isFirebaseStorageConfigured ? <Upload size={14} /> : <Flame size={14} />}
                  <span>{uploadProgress !== null ? `${uploadProgress}%` : 'Upload'}</span>
                  <input type="file" accept="image/*" className="visually-hidden" onChange={handleFirebaseImageUpload} disabled={uploadProgress !== null} />
                </label>
              </div>
            </div>

            <div className="field">
              <label htmlFor="prod-desc">Description</label>
              <textarea id="prod-desc" rows={3} required className="textarea" value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} />
            </div>

            <div className="flex flex-wrap gap-5 text-sm">
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={productForm.isNewArrival} onChange={(e) => setProductForm({ ...productForm, isNewArrival: e.target.checked })} />
                <span>New Arrival</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={productForm.isFlashDeal} onChange={(e) => setProductForm({ ...productForm, isFlashDeal: e.target.checked })} />
                <span>Special Offer</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={productForm.featured} onChange={(e) => setProductForm({ ...productForm, featured: e.target.checked })} />
                <span>Featured</span>
              </label>
            </div>
          </div>

          <div className="dialog-footer">
            <button type="button" className="btn btn-secondary" onClick={closeProductDialog}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={savingProduct || uploadProgress !== null}>
              {savingProduct ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </dialog>

      {/* Delete Confirmation Modal */}
      <dialog ref={deleteDialogRef} className="native-dialog dialog-sm" aria-labelledby="delete-dialog-title" closedby="any" onClose={handleDeleteDialogClose}>
        <div className="dialog-header">
          <h1 id="delete-dialog-title">Delete this product?</h1>
        </div>
        <div className="dialog-body">
          <p className="m-0 text-ink-muted">
            Permanently remove <strong className="text-ink-strong">{productToDelete?.name}</strong> from your store? This cannot be undone.
          </p>
        </div>
        <form method="dialog" className="dialog-footer">
          <button value="cancel" autoFocus className="btn btn-secondary">Cancel</button>
          <button value="delete" className="btn btn-danger">Delete Product</button>
        </form>
      </dialog>

      {/* Full MongoDB Factory Restore Confirmation Modal */}
      <dialog ref={restoreDialogRef} className="native-dialog dialog-sm" aria-labelledby="restore-dialog-title" closedby="any" onClose={handleRestoreDialogClose}>
        <div className="dialog-header">
          <h1 id="restore-dialog-title">Restore default MongoDB data?</h1>
        </div>
        <div className="dialog-body">
          <p className="m-0 text-ink-muted">
            This will restore all <strong className="text-ink-strong">164 catalog products</strong> and reset the Storefront CMS banners and copy in MongoDB Atlas back to their curated defaults. Customer accounts and orders are preserved.
          </p>
        </div>
        <form method="dialog" className="dialog-footer">
          <button value="cancel" autoFocus className="btn btn-secondary">Cancel</button>
          <button value="restore" className="btn btn-primary">Confirm Restore</button>
        </form>
      </dialog>
    </div>
  );
}
