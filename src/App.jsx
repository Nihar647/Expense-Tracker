import React, { useState, useEffect, useMemo, useCallback } from 'react';
import supabase from './supabaseClient';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Plus,
  Search,
  Filter,
  Trash2,
  PieChart as PieChartIcon,
  DollarSign,
  UserCheck,
  Lock,
  UserPlus,
  LogOut,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  RefreshCw,
  Sliders,
  Sun,
  Moon,
  Monitor,
  Smartphone
} from 'lucide-react';

const CATEGORIES = [
  { name: 'Food & Dining', icon: '🍕', color: '#f59e0b' },
  { name: 'Rent & Housing', icon: '🏠', color: '#3b82f6' },
  { name: 'Salary & Income', icon: '💼', color: '#10b981' },
  { name: 'Entertainment', icon: '🎬', color: '#8b5cf6' },
  { name: 'Utilities & Bills', icon: '⚡', color: '#ec4899' },
  { name: 'Shopping', icon: '🛍️', color: '#06b6d4' },
  { name: 'Healthcare', icon: '💊', color: '#ef4444' },
  { name: 'Transportation', icon: '🚗', color: '#6366f1' },
  { name: 'Other', icon: '📌', color: '#64748b' }
];

const DEFAULT_ALEX_USER = {
  username: 'alex',
  password: 'password123',
  securityQ: 'First Pet',
  securityA: 'fluffy'
};

const INITIAL_TRANSACTIONS = [
  { id: '1', type: 'income', amount: 65000, category: 'Salary & Income', date: '2026-08-01', note: 'Monthly Salary Credit' },
  { id: '2', type: 'expense', amount: 18000, category: 'Rent & Housing', date: '2026-08-02', note: 'Apartment Rent' },
  { id: '3', type: 'expense', amount: 4500, category: 'Food & Dining', date: '2026-08-03', note: 'Grocery & Dinners' },
  { id: '4', type: 'expense', amount: 3200, category: 'Utilities & Bills', date: '2026-08-03', note: 'Electricity & Wifi' },
  { id: '5', type: 'expense', amount: 2800, category: 'Entertainment', date: '2026-08-04', note: 'Weekend Movie & Outing' }
];

export default function App() {
  // Theme State ('dark' | 'light')
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('spendwise_theme') || 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('spendwise_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // View Mode State ('desktop' | 'phone')
  const [viewMode, setViewMode] = useState(() => {
    const saved = localStorage.getItem('spendwise_view_mode');
    if (saved === 'desktop' || saved === 'phone') return saved;
    return typeof window !== 'undefined' && window.innerWidth <= 768 ? 'phone' : 'desktop';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-view', viewMode);
    localStorage.setItem('spendwise_view_mode', viewMode);
  }, [viewMode]);

  const toggleViewMode = () => {
    setViewMode((prev) => (prev === 'desktop' ? 'phone' : 'desktop'));
  };

  const renderViewToggleButton = () => (
    <button
      type="button"
      onClick={toggleViewMode}
      className="view-toggle-btn"
      title={viewMode === 'desktop' ? 'Switch to Phone Site UI' : 'Switch to Desktop Site UI'}
    >
      {viewMode === 'desktop' ? <Smartphone size={15} /> : <Monitor size={15} />}
      <span>{viewMode === 'desktop' ? 'Phone Site' : 'Desktop Site'}</span>
    </button>
  );

  // Authentication State
  const [currentUser, setCurrentUser] = useState(() => {
    return JSON.parse(localStorage.getItem('spendwise_user')) || null;
  });

  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [usersStore, setUsersStore] = useState(() => {
    return JSON.parse(localStorage.getItem('spendwise_registered_users')) || [DEFAULT_ALEX_USER];
  });

  // Auth Form Fields
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirmPass, setAuthConfirmPass] = useState('');
  const [authSecurityQ, setAuthSecurityQ] = useState('First Pet');
  const [authSecurityA, setAuthSecurityA] = useState('');
  const [authMsg, setAuthMsg] = useState({ type: '', text: '' });

  // App Data State
  const [transactions, setTransactions] = useState([]);

  const [monthlyBudget, setMonthlyBudget] = useState(() => {
    return Number(localStorage.getItem('spendwise_budget')) || 40000;
  });

  // Filter & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // New Transaction Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [txType, setTxType] = useState('expense');
  const [txAmount, setTxAmount] = useState('');
  const [txCategory, setTxCategory] = useState('Food & Dining');
  const [txDate, setTxDate] = useState(new Date().toISOString().split('T')[0]);
  const [txTime, setTxTime] = useState('');
  const [txNote, setTxNote] = useState('');

  // Additional UI states
  const [useCurrentTime, setUseCurrentTime] = useState(true);
  const [undoInfo, setUndoInfo] = useState(null);
  const [dbError, setDbError] = useState('');

  const fetchAppData = useCallback(async () => {
    const [txRes, settingsRes] = await Promise.all([
      supabase
        .from('transactions')
        .select('*')
        .order('date', { ascending: false }),
      supabase
        .from('app_settings')
        .select('monthly_budget')
        .eq('id', 'alex')
        .maybeSingle()
    ]);

    if (txRes.error) {
      console.error('Error fetching transactions:', txRes.error);
      setDbError(txRes.error.message);
    } else {
      setDbError('');
      setTransactions(txRes.data || []);
    }

    if (settingsRes.error) {
      console.error('Error fetching settings:', settingsRes.error);
    } else if (settingsRes.data && settingsRes.data.monthly_budget != null) {
      const syncedBudget = Number(settingsRes.data.monthly_budget);
      if (!isNaN(syncedBudget) && syncedBudget > 0) {
        setMonthlyBudget(syncedBudget);
        localStorage.setItem('spendwise_budget', String(syncedBudget));
      }
    }
  }, []);

  useEffect(() => {
    fetchAppData();

    const handleFocus = () => {
      fetchAppData();
    };
    window.addEventListener('focus', handleFocus);

    // Real-time sync across open browsers/tabs
    const channel = supabase
      .channel('spendwise-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, () => {
        fetchAppData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'app_settings' }, () => {
        fetchAppData();
      })
      .subscribe();

    return () => {
      window.removeEventListener('focus', handleFocus);
      supabase.removeChannel(channel);
    };
  }, [fetchAppData, currentUser]);

  const updateMonthlyBudget = async (newBudget) => {
    const numericBudget = Number(newBudget);
    if (!numericBudget || isNaN(numericBudget) || numericBudget <= 0) return;
    setMonthlyBudget(numericBudget);
    localStorage.setItem('spendwise_budget', String(numericBudget));

    const { error } = await supabase
      .from('app_settings')
      .upsert(
        { id: 'alex', monthly_budget: numericBudget, updated_at: new Date().toISOString() },
        { onConflict: 'id' }
      );
    if (error) {
      console.error('Error saving budget:', error);
    }
  };

  useEffect(() => {
    localStorage.setItem('spendwise_registered_users', JSON.stringify(usersStore));
  }, [usersStore]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('spendwise_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('spendwise_user');
    }
  }, [currentUser]);

  // Auth Handlers
  const handleRegister = (e) => {
    e.preventDefault();
    setAuthMsg({ type: '', text: '' });

    if (!authUsername.trim() || !authPassword.trim()) {
      setAuthMsg({ type: 'error', text: 'Please fill out all fields.' });
      return;
    }
    if (authPassword !== authConfirmPass) {
      setAuthMsg({ type: 'error', text: 'Passwords do not match!' });
      return;
    }

    const existing = usersStore.find((u) => u.username.toLowerCase() === authUsername.toLowerCase());
    if (existing) {
      setAuthMsg({ type: 'error', text: 'Username already registered! Try logging in.' });
      return;
    }

    const newUser = {
      username: authUsername.trim(),
      password: authPassword,
      securityQ: authSecurityQ,
      securityA: authSecurityA.trim().toLowerCase()
    };

    setUsersStore([...usersStore, newUser]);
    setCurrentUser(newUser);
    setAuthMsg({ type: 'success', text: 'Registration successful! Logging in...' });
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setAuthMsg({ type: '', text: '' });

    const user = usersStore.find(
      (u) => u.username.toLowerCase() === authUsername.trim().toLowerCase() && u.password === authPassword
    );

    if (user) {
      setCurrentUser(user);
      setAuthMsg({ type: 'success', text: 'Login successful!' });
    } else {
      setAuthMsg({ type: 'error', text: 'Invalid username or password credentials.' });
    }
  };

  const handleAlexQuickLogin = () => {
    const alexUser =
      usersStore.find((u) => u.username.toLowerCase() === 'alex') || DEFAULT_ALEX_USER;
    setCurrentUser(alexUser);
    setAuthMsg({ type: 'success', text: 'Logged in as alex!' });
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    setAuthMsg({ type: '', text: '' });

    const user = usersStore.find((u) => u.username.toLowerCase() === authUsername.toLowerCase());

    if (!user) {
      setAuthMsg({ type: 'error', text: 'No user account found with this username.' });
      return;
    }

    if (user.securityA && user.securityA.toLowerCase() === authSecurityA.trim().toLowerCase()) {
      if (authPassword !== authConfirmPass) {
        setAuthMsg({ type: 'error', text: 'New passwords do not match!' });
        return;
      }

      const updated = usersStore.map((u) => (u.username.toLowerCase() === user.username.toLowerCase() ? { ...u, password: authPassword } : u));
      setUsersStore(updated);
      setAuthMsg({ type: 'success', text: 'Password reset successful! Please log in with your new password.' });
      setAuthMode('login');
    } else {
      setAuthMsg({ type: 'error', text: 'Security question answer is incorrect!' });
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setAuthUsername('');
    setAuthPassword('');
  };

  const handleAddTransaction = async (e) => {
    e.preventDefault();
    if (!txAmount || Number(txAmount) <= 0) return;

    // Determine timestamp
    let timestamp = txDate;
    if (!useCurrentTime && txTime) {
      // Combine date and time into ISO string
      timestamp = `${txDate}T${txTime}`;
    }

    const newTx = {
      id: Date.now().toString(),
      type: txType,
      amount: parseFloat(txAmount),
      category: txCategory,
      date: timestamp,
      note: txNote || txCategory,
    };

    // Optimistically update UI
    setTransactions([newTx, ...transactions]);

    // Persist to Supabase
    const { error } = await supabase.from('transactions').insert([newTx]);
    if (error) {
      console.error('Error inserting transaction:', error);
      setDbError(error.message);
    } else {
      setDbError('');
    }

    setIsModalOpen(false);
    setTxAmount('');
    setTxNote('');
    // Reset date/time to defaults
    setTxDate(new Date().toISOString().split('T')[0]);
    setTxTime('');
    setUseCurrentTime(true);
  };

  const exportCSV = () => {
  if (!transactions.length) return;
  const headers = ['id','type','amount','category','date','note'];
  const rows = transactions.map(tx => headers.map(h => `"${tx[h] ?? ''}"`).join(','));
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'transactions.csv';
  a.click();
  URL.revokeObjectURL(url);
};

const undoDelete = () => {
  if (!undoInfo?.tx) return;
  const tx = undoInfo.tx;
  supabase.from('transactions').insert([tx]).then(({ error }) => {
    if (error) console.error('Undo insert error:', error);
  });
  setTransactions([tx, ...transactions]);
  setUndoInfo(null);
};

const handleDeleteTransaction = (id) => {
  const tx = transactions.find(t => t.id === id);
  if (!tx) return;
  // Optimistically remove from UI
  setTransactions(transactions.filter(t => t.id !== id));
  // Show undo toast info
  setUndoInfo({ tx });
  // Delete from Supabase
  supabase.from('transactions').delete().eq('id', id).then(({ error }) => {
    if (error) console.error('Delete error:', error);
  });
  // Clear undo after 5 seconds
  setTimeout(() => setUndoInfo(null), 5000);
};



  const handleRestoreDemoRecords = async () => {
    setTransactions(INITIAL_TRANSACTIONS);
    const { error: deleteErr } = await supabase.from('transactions').delete().neq('id', '');
    if (deleteErr) {
      console.error('Error clearing before demo restore:', deleteErr);
    }
    const { error } = await supabase.from('transactions').upsert(INITIAL_TRANSACTIONS, { onConflict: 'id' });
    if (error) {
      console.error('Error restoring demo records:', error);
      setDbError(error.message);
    } else {
      setDbError('');
    }
  };

  const handleClearAllTransactions = async () => {
    if (!confirm('Are you sure you want to clear all transaction records?')) return;
    setTransactions([]);
    const { error } = await supabase.from('transactions').delete().neq('id', '');
    if (error) {
      console.error('Error clearing transactions:', error);
      setDbError(error.message);
    } else {
      setDbError('');
    }
  };

  // Computed Financial Aggregates
  const totalIncome = useMemo(() => {
    return transactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions]);

  const totalExpense = useMemo(() => {
    return transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions]);

  const netBalance = totalIncome - totalExpense;

  const budgetUsagePercent = Math.min(Math.round((totalExpense / (monthlyBudget || 1)) * 100), 100);
  const isBudgetWarning = totalExpense >= monthlyBudget * 0.8;
  const isBudgetExceeded = totalExpense >= monthlyBudget;

  // Filtered List
  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const matchesSearch =
        t.note.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = typeFilter === 'all' || t.type === typeFilter;
      const matchesCategory = categoryFilter === 'all' || t.category === categoryFilter;
      return matchesSearch && matchesType && matchesCategory;
    });
  }, [transactions, searchQuery, typeFilter, categoryFilter]);

  // Category Breakdown Aggregates
  const categoryBreakdown = useMemo(() => {
    const expenses = transactions.filter((t) => t.type === 'expense');
    const map = {};
    expenses.forEach((t) => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });
    return Object.keys(map).map((catName) => {
      const meta = CATEGORIES.find((c) => c.name === catName) || { icon: '📌', color: '#94a3b8' };
      return {
        name: catName,
        amount: map[catName],
        icon: meta.icon,
        color: meta.color,
        percent: Math.round((map[catName] / (totalExpense || 1)) * 100)
      };
    }).sort((a, b) => b.amount - a.amount);
  }, [transactions, totalExpense]);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  // If not logged in, render authentication view
  if (!currentUser) {
    return (
      <div className="auth-shell">
        {/* Top Utility Bar: View Mode & Theme Toggles */}
        <div className="auth-topbar">
          {renderViewToggleButton()}
          <button onClick={toggleTheme} className="theme-toggle-btn">
            {theme === 'dark' ? <Sun size={16} color="#f59e0b" /> : <Moon size={16} color="#6366f1" />}
            <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
        </div>

        <div className="glass-card animate-fade-in auth-card">
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{
              width: '64px', height: '64px', borderRadius: '20px',
              background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem',
              boxShadow: '0 8px 24px rgba(99, 102, 241, 0.4)'
            }}>
              <Wallet size={32} color="#fff" />
            </div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.5px' }}>SpendWise</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
              Intelligent Expense & Budget Tracking System
            </p>
          </div>

          {/* Auth Tab switcher */}
          <div style={{
            display: 'flex', background: 'var(--bg-input)', padding: '4px', borderRadius: '12px', marginBottom: '1.5rem'
          }}>
            <button
              onClick={() => { setAuthMode('login'); setAuthMsg({ type: '', text: '' }); }}
              style={{
                flex: 1, padding: '0.6rem', borderRadius: '8px', border: 'none',
                background: authMode === 'login' ? 'var(--accent-primary)' : 'transparent',
                color: authMode === 'login' ? '#fff' : 'var(--text-muted)',
                fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', transition: 'all 0.2s'
              }}
            >
              Login
            </button>
            <button
              onClick={() => { setAuthMode('register'); setAuthMsg({ type: '', text: '' }); }}
              style={{
                flex: 1, padding: '0.6rem', borderRadius: '8px', border: 'none',
                background: authMode === 'register' ? 'var(--accent-primary)' : 'transparent',
                color: authMode === 'register' ? '#fff' : 'var(--text-muted)',
                fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', transition: 'all 0.2s'
              }}
            >
              Register
            </button>
            <button
              onClick={() => { setAuthMode('forgot'); setAuthMsg({ type: '', text: '' }); }}
              style={{
                flex: 1, padding: '0.6rem', borderRadius: '8px', border: 'none',
                background: authMode === 'forgot' ? 'var(--accent-primary)' : 'transparent',
                color: authMode === 'forgot' ? '#fff' : 'var(--text-muted)',
                fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', transition: 'all 0.2s'
              }}
            >
              Forgot
            </button>
          </div>

          {authMsg.text && (
            <div style={{
              padding: '0.75rem 1rem', borderRadius: '10px', fontSize: '0.85rem', marginBottom: '1.25rem',
              background: authMsg.type === 'error' ? 'var(--color-expense-glow)' : 'var(--color-income-glow)',
              border: authMsg.type === 'error' ? '1px solid rgba(244, 63, 94, 0.3)' : '1px solid rgba(16, 185, 129, 0.3)',
              color: authMsg.type === 'error' ? 'var(--color-expense)' : 'var(--color-income)',
              display: 'flex', alignItems: 'center', gap: '0.5rem'
            }}>
              {authMsg.type === 'error' ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />}
              {authMsg.text}
            </div>
          )}

          {authMode === 'login' && (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 600 }}>Username</label>
                <input
                  type="text" className="glass-input" placeholder="e.g. alex" required
                  value={authUsername} onChange={(e) => setAuthUsername(e.target.value)}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 600 }}>Password</label>
                <input
                  type="password" className="glass-input" placeholder="••••••••" required
                  value={authPassword} onChange={(e) => setAuthPassword(e.target.value)}
                />
              </div>
              <button type="submit" className="btn-primary" style={{ marginTop: '0.5rem', width: '100%' }}>
                <UserCheck size={18} /> Login to Dashboard
              </button>
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '0.25rem' }}>
                <button
                  type="button"
                  onClick={handleAlexQuickLogin}
                  className="btn-secondary"
                  style={{ fontSize: '0.78rem', padding: '0.35rem 0.85rem' }}
                >
                  alex login
                </button>
              </div>
            </form>
          )}

          {authMode === 'register' && (
            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 600 }}>Choose Username</label>
                <input
                  type="text" className="glass-input" placeholder="Enter username" required
                  value={authUsername} onChange={(e) => setAuthUsername(e.target.value)}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 600 }}>Password</label>
                <input
                  type="password" className="glass-input" placeholder="Enter password" required
                  value={authPassword} onChange={(e) => setAuthPassword(e.target.value)}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 600 }}>Confirm Password</label>
                <input
                  type="password" className="glass-input" placeholder="Re-enter password" required
                  value={authConfirmPass} onChange={(e) => setAuthConfirmPass(e.target.value)}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 600 }}>Security Question</label>
                <select className="glass-input" value={authSecurityQ} onChange={(e) => setAuthSecurityQ(e.target.value)}>
                  <option value="First Pet">What was the name of your first pet?</option>
                  <option value="Birth City">What city were you born in?</option>
                  <option value="Favorite Food">What is your favorite food?</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 600 }}>Security Answer</label>
                <input
                  type="text" className="glass-input" placeholder="Answer for account recovery" required
                  value={authSecurityA} onChange={(e) => setAuthSecurityA(e.target.value)}
                />
              </div>
              <button type="submit" className="btn-primary" style={{ marginTop: '0.5rem', width: '100%' }}>
                <UserPlus size={18} /> Create Account
              </button>
            </form>
          )}

          {authMode === 'forgot' && (
            <form onSubmit={handleForgotPassword} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 600 }}>Registered Username</label>
                <input
                  type="text" className="glass-input" placeholder="Enter your username" required
                  value={authUsername} onChange={(e) => setAuthUsername(e.target.value)}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 600 }}>Security Answer</label>
                <input
                  type="text" className="glass-input" placeholder="Your security answer" required
                  value={authSecurityA} onChange={(e) => setAuthSecurityA(e.target.value)}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 600 }}>New Password</label>
                <input
                  type="password" className="glass-input" placeholder="Enter new password" required
                  value={authPassword} onChange={(e) => setAuthPassword(e.target.value)}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 600 }}>Confirm New Password</label>
                <input
                  type="password" className="glass-input" placeholder="Confirm new password" required
                  value={authConfirmPass} onChange={(e) => setAuthConfirmPass(e.target.value)}
                />
              </div>
              <button type="submit" className="btn-primary" style={{ marginTop: '0.5rem', width: '100%' }}>
                <Lock size={18} /> Reset Password
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // Dashboard Application View
  return (
    <div className="desktop-scroll-wrapper">
    <div className="app-shell">
      {/* Top Navbar */}
      <header className="glass-card animate-fade-in app-header">
        <div className="header-top-group">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '40px', height: '40px', borderRadius: '12px',
              background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(99,102,241,0.4)',
              flexShrink: 0
            }}>
              <Wallet size={20} color="#fff" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, lineHeight: 1.1 }}>SpendWise</h2>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Expense Tracking & Budget Control</span>
            </div>
          </div>

          {viewMode === 'phone' && (
            <div className="header-utilities">
              {renderViewToggleButton()}
              <button onClick={toggleTheme} className="theme-toggle-btn" title="Toggle Light/Dark Theme">
                {theme === 'dark' ? <Sun size={15} color="#f59e0b" /> : <Moon size={15} color="#6366f1" />}
              </button>
            </div>
          )}
        </div>

        <div className="header-actions">
          {viewMode === 'desktop' && (
            <>
              {renderViewToggleButton()}
              <button onClick={toggleTheme} className="theme-toggle-btn" title="Toggle Light/Dark Theme">
                {theme === 'dark' ? <Sun size={16} color="#f59e0b" /> : <Moon size={16} color="#6366f1" />}
                <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
              </button>
            </>
          )}

          <button onClick={() => setIsModalOpen(true)} className="btn-primary btn-add-record">
            <Plus size={18} /> Add Record
          </button>
          <button onClick={exportCSV} className="btn-secondary" title="Export all transactions as CSV">
            Export CSV
          </button>
          <button onClick={handleLogout} className="btn-secondary" title="Logout">
            <LogOut size={16} /> <span style={{ fontSize: '0.85rem' }}>Logout</span>
          </button>
        </div>
      </header>

      {/* Database Sync Warning if Supabase tables are missing */}
      {dbError && (
        <div className="animate-fade-in" style={{
          padding: '0.85rem 1.25rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem',
          background: 'var(--color-expense-glow)', border: '1px solid rgba(244, 63, 94, 0.4)',
          color: 'var(--color-expense)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.6rem'
        }}>
          <AlertTriangle size={18} />
          <span>Database sync error: {dbError}</span>
        </div>
      )}

      {/* Budget Alert Notice if Triggered */}
      {isBudgetWarning && (
        <div className="animate-fade-in budget-alert" style={{
          background: isBudgetExceeded ? 'var(--color-expense-glow)' : 'var(--color-warning-glow)',
          border: isBudgetExceeded ? '1px solid rgba(244, 63, 94, 0.4)' : '1px solid rgba(245, 158, 11, 0.4)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              padding: '0.5rem', borderRadius: '10px',
              background: isBudgetExceeded ? 'var(--color-expense)' : 'var(--color-warning)', color: '#fff'
            }}>
              <AlertTriangle size={20} />
            </div>
            <div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: isBudgetExceeded ? 'var(--color-expense)' : 'var(--color-warning)' }}>
                {isBudgetExceeded ? '⚠️ BUDGET LIMIT EXCEEDED!' : '⚡ BUDGET WARNING NOTICE'}
              </h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {isBudgetExceeded
                  ? `Your total expenses (${formatCurrency(totalExpense)}) have crossed your set limit of ${formatCurrency(monthlyBudget)}.`
                  : `You have consumed ${budgetUsagePercent}% of your monthly expense budget limit (${formatCurrency(monthlyBudget)}).`}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              const newB = prompt('Update Monthly Budget Threshold:', monthlyBudget);
              if (newB && !isNaN(newB)) updateMonthlyBudget(Number(newB));
            }}
            className="btn-secondary" style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', whiteSpace: 'nowrap' }}
          >
            Adjust Budget
          </button>
        </div>
      )}

      {/* Financial Summary Cards Grid */}
{undoInfo && (
  <div className="glass-card" style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
    <span>Transaction deleted.</span>
    <button onClick={undoDelete} className="btn-primary" style={{ marginLeft: 'auto' }}>Undo</button>
  </div>
)}
      <div className="summary-grid">
        {/* Total Balance */}
        <div className="glass-card kpi-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
            <div style={{ minWidth: 0 }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Net Balance</span>
              <h3 className="kpi-value" style={{ color: netBalance >= 0 ? 'var(--text-main)' : 'var(--color-expense)' }}>
                {formatCurrency(netBalance)}
              </h3>
            </div>
            <div className="kpi-icon-box" style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--accent-primary)' }}>
              <DollarSign size={20} />
            </div>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Sparkles size={13} color="var(--accent-primary)" /> Live balance computed
          </div>
        </div>

        {/* Total Income */}
        <div className="glass-card kpi-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
            <div style={{ minWidth: 0 }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Income</span>
              <h3 className="kpi-value" style={{ color: 'var(--color-income)' }}>
                {formatCurrency(totalIncome)}
              </h3>
            </div>
            <div className="kpi-icon-box" style={{ background: 'var(--color-income-glow)', color: 'var(--color-income)' }}>
              <ArrowUpRight size={20} />
            </div>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-income)', marginTop: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <TrendingUp size={13} /> Recorded earnings
          </div>
        </div>

        {/* Total Expense */}
        <div className="glass-card kpi-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
            <div style={{ minWidth: 0 }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Expenses</span>
              <h3 className="kpi-value" style={{ color: 'var(--color-expense)' }}>
                {formatCurrency(totalExpense)}
              </h3>
            </div>
            <div className="kpi-icon-box" style={{ background: 'var(--color-expense-glow)', color: 'var(--color-expense)' }}>
              <ArrowDownRight size={20} />
            </div>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-expense)', marginTop: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <TrendingDown size={13} /> Total outgoings
          </div>
        </div>

        {/* Budget Meter */}
        <div className="glass-card kpi-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
            <div style={{ minWidth: 0 }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Monthly Budget</span>
              <h3 className="kpi-value" style={{ color: 'var(--text-main)' }}>
                {formatCurrency(monthlyBudget)}
              </h3>
            </div>
            <button
              onClick={() => {
                const b = prompt('Set Monthly Budget Limit:', monthlyBudget);
                if (b && !isNaN(b)) updateMonthlyBudget(Number(b));
              }}
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', flexShrink: 0 }}
              title="Edit Budget"
            >
              <Sliders size={18} />
            </button>
          </div>
          {/* Progress bar */}
          <div style={{ marginTop: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: '0.3rem' }}>
              <span>{budgetUsagePercent}% Used</span>
              <span>Limit: {formatCurrency(monthlyBudget)}</span>
            </div>
            <div style={{ width: '100%', height: '8px', background: 'var(--border-light)', borderRadius: '999px', overflow: 'hidden' }}>
              <div style={{
                height: '100%', width: `${budgetUsagePercent}%`,
                background: isBudgetExceeded
                  ? 'linear-gradient(90deg, #f43f5e, #e11d48)'
                  : isBudgetWarning
                    ? 'linear-gradient(90deg, #f59e0b, #d97706)'
                    : 'linear-gradient(90deg, #6366f1, #10b981)',
                transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
              }} />
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Transactions & Category Analytics */}
      <div className="main-grid">
        
        {/* Left Column: Transaction List (8 Columns) */}
        <div className="glass-card main-col-left">
          
          {/* Controls Bar */}
          <div className="tx-controls-bar">
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Recent Transactions</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{filteredTransactions.length} records found</p>
            </div>

            <div className="tx-filters">
              {/* Search Bar */}
              <div className="tx-search-wrap">
                <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
                <input
                  type="text" className="glass-input" placeholder="Search..."
                  style={{ fontSize: '0.85rem', padding: '0.5rem 0.75rem 0.5rem 2.2rem' }}
                  value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Type Filter */}
              <select
                className="glass-input tx-select"
                value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
              >
                <option value="all">All Types</option>
                <option value="income">Income Only</option>
                <option value="expense">Expense Only</option>
              </select>

              {/* Category Filter */}
              <select
                className="glass-input tx-select"
                value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Transactions Table / List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {filteredTransactions.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-dim)' }}>
                <Filter size={36} style={{ opacity: 0.4, marginBottom: '0.5rem' }} />
                <p>No transactions match your current filters.</p>
              </div>
            ) : (
              filteredTransactions.map((tx) => {
                const catMeta = CATEGORIES.find((c) => c.name === tx.category) || { icon: '📌' };
                const isIncome = tx.type === 'income';

                return (
                  <div key={tx.id} className="tx-item">
                    <div className="tx-item-left">
                      <div style={{
                        width: '38px', height: '38px', borderRadius: '12px', flexShrink: 0,
                        background: isIncome ? 'var(--color-income-glow)' : 'var(--color-expense-glow)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.15rem'
                      }}>
                        {catMeta.icon}
                      </div>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div className="tx-item-note">
                          {tx.note || tx.category}
                        </div>
                        <div className="tx-item-meta">
                          <span>{tx.category}</span>
                          <span>•</span>
                          <span>{tx.date}</span>
                        </div>
                      </div>
                    </div>

                    <div className="tx-item-right">
                      <div style={{
                        fontWeight: 700, fontSize: '0.98rem',
                        color: isIncome ? 'var(--color-income)' : 'var(--color-expense)',
                        textAlign: 'right', whiteSpace: 'nowrap'
                      }}>
                        {isIncome ? '+' : '-'}{formatCurrency(tx.amount)}
                      </div>
                      <button
                        onClick={() => handleDeleteTransaction(tx.id)}
                        className="btn-danger" style={{ padding: '0.35rem 0.55rem', fontSize: '0.75rem' }}
                        title="Delete Record"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Category Breakdown & Quick Actions (4 Columns) */}
        <div className="main-col-right">
          
          {/* Category Distribution */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <PieChartIcon size={18} color="var(--accent-primary)" /> Expense Breakdown
            </h3>

            {categoryBreakdown.length === 0 ? (
              <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem', textAlign: 'center', padding: '1rem' }}>
                No expenses logged yet.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {categoryBreakdown.map((item) => (
                  <div key={item.name}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 500 }}>
                        <span>{item.icon}</span> {item.name}
                      </span>
                      <span style={{ fontWeight: 700 }}>{formatCurrency(item.amount)} ({item.percent}%)</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: 'var(--border-light)', borderRadius: '999px', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', width: `${item.percent}%`, background: item.color, borderRadius: '999px'
                      }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions & Demo Reset */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>System Controls</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <button
                onClick={handleRestoreDemoRecords}
                className="btn-secondary" style={{ width: '100%', justifyContent: 'center' }}
              >
                <RefreshCw size={16} /> Restore Sample Demo Records
              </button>
              
              <button
                onClick={handleClearAllTransactions}
                className="btn-danger" style={{ width: '100%', justifyContent: 'center', fontSize: '0.85rem' }}
              >
                <Trash2 size={16} /> Clear All Transactions
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Modal for Adding New Transaction */}
      {isModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem'
        }}>
          <div className="glass-card animate-fade-in modal-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Record Transaction</h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>

            <form onSubmit={handleAddTransaction} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              {/* Type Switcher */}
              <div style={{ display: 'flex', background: 'var(--bg-input)', padding: '4px', borderRadius: '10px' }}>
                <button
                  type="button"
                  onClick={() => setTxType('expense')}
                  style={{
                    flex: 1, padding: '0.6rem', borderRadius: '8px', border: 'none',
                    background: txType === 'expense' ? 'var(--color-expense)' : 'transparent',
                    color: txType === 'expense' ? '#fff' : 'var(--text-muted)',
                    fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer'
                  }}
                >
                  Expense
                </button>
                <button
                  type="button"
                  onClick={() => setTxType('income')}
                  style={{
                    flex: 1, padding: '0.6rem', borderRadius: '8px', border: 'none',
                    background: txType === 'income' ? 'var(--color-income)' : 'transparent',
                    color: txType === 'income' ? '#fff' : 'var(--text-muted)',
                    fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer'
                  }}
                >
                  Income
                </button>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 600 }}>Amount (₹)</label>
                <input
                  type="number" step="any" className="glass-input" placeholder="0.00" required autoFocus
                  value={txAmount} onChange={(e) => setTxAmount(e.target.value)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 600 }}>Category</label>
                <select className="glass-input" value={txCategory} onChange={(e) => setTxCategory(e.target.value)}>
                  {CATEGORIES.map((c) => (
                    <option key={c.name} value={c.name}>{c.icon} {c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 600 }}>Date</label>
                <input
                  type="date" className="glass-input" required
                  value={txDate} onChange={(e) => setTxDate(e.target.value)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 600 }}>Note / Description</label>
                <input
                  type="text" className="glass-input" placeholder="e.g. Grocery at Supermarket"
                  value={txNote} onChange={(e) => setTxNote(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                  Save Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
    </div>
  );
}
