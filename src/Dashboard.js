function Dashboard({ user, onLogout }) {
  const [transactions, setTransactions] = React.useState(() => {
    return JSON.parse(localStorage.getItem('finance_transactions')) || [
      { id: 1, name: 'Monthly Salary', amount: 4500, type: 'income', tag: 'Salary', date: '2026-08-01' },
      { id: 2, name: 'Apartment Rent', amount: 1200, type: 'expense', tag: 'Rent', date: '2026-08-02' },
      { id: 3, name: 'Grocery Shopping', amount: 350, type: 'expense', tag: 'Food', date: '2026-08-05' },
      { id: 4, name: 'Freelance Design Work', amount: 800, type: 'income', tag: 'Freelance', date: '2026-08-08' },
      { id: 5, name: 'Utilities & Internet', amount: 150, type: 'expense', tag: 'Utilities', date: '2026-08-10' }
    ];
  });

  const [showIncomeModal, setShowIncomeModal] = React.useState(false);
  const [showExpenseModal, setShowExpenseModal] = React.useState(false);

  // Form inputs for new transaction
  const [name, setName] = React.useState('');
  const [amount, setAmount] = React.useState('');
  const [date, setDate] = React.useState(new Date().toISOString().split('T')[0]);
  const [tag, setTag] = React.useState('Food');

  // Filter & Sort State
  const [searchQuery, setSearchQuery] = React.useState('');
  const [typeFilter, setTypeFilter] = React.useState('all');
  const [sortBy, setSortBy] = React.useState('date-desc');

  const lineChartRef = React.useRef(null);
  const pieChartRef = React.useRef(null);
  const lineInstance = React.useRef(null);
  const pieInstance = React.useRef(null);

  // Sync with LocalStorage
  React.useEffect(() => {
    localStorage.setItem('finance_transactions', JSON.stringify(transactions));
    updateCharts();
  }, [transactions]);

  // Financial Stats Calculation
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

  const currentBalance = totalIncome - totalExpenses;

  // Add Transaction Handler
  const handleAddTransaction = (type) => {
    if (!name.trim() || !amount || parseFloat(amount) <= 0 || !date) {
      alert('Please fill out all fields with a valid positive amount.');
      return;
    }

    const newTx = {
      id: Date.now(),
      name: name.trim(),
      amount: parseFloat(amount),
      type: type,
      tag: tag,
      date: date
    };

    setTransactions(prev => [newTx, ...prev]);

    // Reset Form & Close Modals
    setName('');
    setAmount('');
    setDate(new Date().toISOString().split('T')[0]);
    setShowIncomeModal(false);
    setShowExpenseModal(false);
  };

  const handleDeleteTransaction = (id) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const handleResetBalance = () => {
    if (confirm('Are you sure you want to reset all transactions and balance?')) {
      setTransactions([]);
    }
  };

  // CSV EXPORT FUNCTIONALITY
  const handleExportCSV = () => {
    if (transactions.length === 0) {
      alert('No transactions available to export.');
      return;
    }

    const csvData = transactions.map(t => ({
      Name: t.name,
      Amount: t.amount,
      Type: t.type,
      Tag: t.tag,
      Date: t.date
    }));

    if (typeof Papa !== 'undefined') {
      const csv = Papa.unparse(csvData);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Financely_Transactions_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // CSV IMPORT FUNCTIONALITY
  const handleImportCSV = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (typeof Papa !== 'undefined') {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          if (results.data && results.data.length > 0) {
            const importedTx = results.data.map((row, idx) => ({
              id: Date.now() + idx,
              name: row.Name || row.name || 'Imported Tx',
              amount: parseFloat(row.Amount || row.amount || 0),
              type: (row.Type || row.type || 'expense').toLowerCase(),
              tag: row.Tag || row.tag || 'General',
              date: row.Date || row.date || new Date().toISOString().split('T')[0]
            })).filter(t => t.amount > 0);

            setTransactions(prev => [...importedTx, ...prev]);
            alert(`Successfully imported ${importedTx.length} transactions!`);
          }
        }
      });
    }
  };

  // CHART.JS VISUALIZATIONS
  const updateCharts = () => {
    if (typeof Chart === 'undefined') return;

    // Line Chart (Income vs Expense Statistics)
    if (lineChartRef.current) {
      if (lineInstance.current) lineInstance.current.destroy();

      const sortedTxs = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
      const dates = [...new Set(sortedTxs.map(t => t.date))];

      const incomeData = dates.map(d => 
        sortedTxs.filter(t => t.date === d && t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
      );

      const expenseData = dates.map(d => 
        sortedTxs.filter(t => t.date === d && t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
      );

      lineInstance.current = new Chart(lineChartRef.current, {
        type: 'line',
        data: {
          labels: dates.length > 0 ? dates : ['No Data'],
          datasets: [
            { label: 'Income ($)', data: incomeData, borderColor: '#4ade80', backgroundColor: 'rgba(74, 222, 128, 0.15)', fill: true, tension: 0.3 },
            { label: 'Expense ($)', data: expenseData, borderColor: '#f87171', backgroundColor: 'rgba(248, 113, 113, 0.15)', fill: true, tension: 0.3 }
          ]
        },
        options: {
          responsive: true,
          plugins: { legend: { labels: { color: '#cbd5e1' } } },
          scales: {
            x: { ticks: { color: '#94a3b8' }, grid: { color: '#334155' } },
            y: { ticks: { color: '#94a3b8' }, grid: { color: '#334155' } }
          }
        }
      });
    }

    // Pie Chart (Expense Distribution by Tag)
    if (pieChartRef.current) {
      if (pieInstance.current) pieInstance.current.destroy();

      const expenseTxs = transactions.filter(t => t.type === 'expense');
      const tagTotals = {};
      expenseTxs.forEach(t => {
        tagTotals[t.tag] = (tagTotals[t.tag] || 0) + t.amount;
      });

      const tags = Object.keys(tagTotals);
      const dataVals = Object.values(tagTotals);

      pieInstance.current = new Chart(pieChartRef.current, {
        type: 'doughnut',
        data: {
          labels: tags.length > 0 ? tags : ['No Expenses'],
          datasets: [{
            data: dataVals.length > 0 ? dataVals : [1],
            backgroundColor: ['#ef4444', '#facc15', '#38bdf8', '#a78bfa', '#fb923c', '#4ade80']
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { labels: { color: '#cbd5e1' } } }
        }
      });
    }
  };

  // Filter & Sort Logic
  const filteredTransactions = transactions
    .filter(t => {
      const q = searchQuery.toLowerCase().trim();
      const nameMatch = t.name.toLowerCase().includes(q) || t.tag.toLowerCase().includes(q);
      const typeMatch = typeFilter === 'all' || t.type === typeFilter;
      return nameMatch && typeMatch;
    })
    .sort((a, b) => {
      if (sortBy === 'date-desc') return new Date(b.date) - new Date(a.date);
      if (sortBy === 'date-asc') return new Date(a.date) - new Date(b.date);
      if (sortBy === 'amount-desc') return b.amount - a.amount;
      if (sortBy === 'amount-asc') return a.amount - b.amount;
      return 0;
    });

  return (
    <div class="dashboard-wrapper">
      <!-- NAVBAR -->
      <header class="dash-navbar">
        <div class="dash-nav-container">
          <h1 class="brand-logo"><i class="fa-solid fa-wallet"></i> Financely.</h1>
          <div class="user-profile-menu">
            <span class="user-name">Welcome, {user ? user.name : 'User'}</span>
            <button class="btn-logout" onClick={onLogout}><i class="fa-solid fa-right-from-bracket"></i> Logout</button>
          </div>
        </div>
      </header>

      <main class="dashboard-content">
        
        <!-- 1. OVERVIEW SUMMARY CARDS -->
        <section class="cards-grid">
          <div class="summary-card balance-card">
            <h3>Current Balance</h3>
            <p class="amount-display">${currentBalance.toFixed(2)}</p>
            <button class="btn-card-action reset-btn" onClick={handleResetBalance}>Reset Balance</button>
          </div>

          <div class="summary-card income-card">
            <h3>Total Income</h3>
            <p class="amount-display income-text">+${totalIncome.toFixed(2)}</p>
            <button class="btn-card-action income-btn" onClick={() => { setTag('Salary'); setShowIncomeModal(true); }}>
              + Add Income
            </button>
          </div>

          <div class="summary-card expense-card">
            <h3>Total Expenses</h3>
            <p class="amount-display expense-text">-${totalExpenses.toFixed(2)}</p>
            <button class="btn-card-action expense-btn" onClick={() => { setTag('Food'); setShowExpenseModal(true); }}>
              - Add Expense
            </button>
          </div>
        </section>

        <!-- 2. CHARTS & FINANCIAL STATISTICS -->
        <section class="charts-section">
          <div class="chart-card line-chart-box">
            <h3 class="chart-title"><i class="fa-solid fa-chart-line"></i> Financial Statistics</h3>
            <canvas ref={lineChartRef}></canvas>
          </div>

          <div class="chart-card pie-chart-box">
            <h3 class="chart-title"><i class="fa-solid fa-chart-pie"></i> Spending Distribution</h3>
            <canvas ref={pieChartRef}></canvas>
          </div>
        </section>

        <!-- 3. TRANSACTIONS TABLE SECTION -->
        <section class="transactions-section">
          <div class="table-header-controls">
            <h2>My Transactions</h2>
            
            <div class="controls-group">
              {/* CSV Export & Import */}
              <button class="btn-csv export-btn" onClick={handleExportCSV}>
                <i class="fa-solid fa-download"></i> Export CSV
              </button>

              <label class="btn-csv import-btn">
                <i class="fa-solid fa-file-import"></i> Import CSV
                <input type="file" accept=".csv" onChange={handleImportCSV} style={{ display: 'none' }} />
              </label>
            </div>
          </div>

          {/* Filters Bar */}
          <div class="filters-bar">
            <div class="search-input-box">
              <i class="fa-solid fa-magnifying-glass"></i>
              <input
                type="text"
                placeholder="Search transactions by name or tag..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div class="select-filters">
              <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                <option value="all">All Types</option>
                <option value="income">Income Only</option>
                <option value="expense">Expense Only</option>
              </select>

              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="date-desc">Sort by Date (Latest)</option>
                <option value="date-asc">Sort by Date (Oldest)</option>
                <option value="amount-desc">Sort by Amount (High to Low)</option>
                <option value="amount-asc">Sort by Amount (Low to High)</option>
              </select>
            </div>
          </div>

          {/* Transactions Data Table */}
          <div class="table-wrapper">
            <table class="transactions-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Amount</th>
                  <th>Type</th>
                  <th>Category / Tag</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.length > 0 ? (
                  filteredTransactions.map(t => (
                    <tr key={t.id}>
                      <td class="tx-name">{t.name}</td>
                      <td class={`tx-amount ${t.type === 'income' ? 'income-text' : 'expense-text'}`}>
                        {t.type === 'income' ? '+' : '-'}${t.amount.toFixed(2)}
                      </td>
                      <td>
                        <span class={`type-pill ${t.type}`}>
                          {t.type.toUpperCase()}
                        </span>
                      </td>
                      <td><span class="tag-badge">{t.tag}</span></td>
                      <td>{t.date}</td>
                      <td>
                        <button class="btn-delete" onClick={() => handleDeleteTransaction(t.id)}>
                          <i class="fa-solid fa-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" class="no-tx">No matching transactions found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

      </main>

      <!-- ADD INCOME MODAL -->
      {showIncomeModal && (
        <div class="modal-overlay">
          <div class="modal-card">
            <h3>Add Income Transaction</h3>
            <div class="form-group">
              <label>Transaction Name</label>
              <input type="text" placeholder="e.g. Salary, Client Payment" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div class="form-group">
              <label>Amount ($)</label>
              <input type="number" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div class="form-group">
              <label>Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div class="form-group">
              <label>Tag / Category</label>
              <select value={tag} onChange={(e) => setTag(e.target.value)}>
                <option value="Salary">Salary</option>
                <option value="Freelance">Freelance</option>
                <option value="Investment">Investment</option>
                <option value="Bonus">Bonus</option>
              </select>
            </div>
            <div class="modal-actions">
              <button class="btn-cancel" onClick={() => setShowIncomeModal(false)}>Cancel</button>
              <button class="btn-confirm income-confirm" onClick={() => handleAddTransaction('income')}>Add Income</button>
            </div>
          </div>
        </div>
      )}

      <!-- ADD EXPENSE MODAL -->
      {showExpenseModal && (
        <div class="modal-overlay">
          <div class="modal-card">
            <h3>Add Expense Transaction</h3>
            <div class="form-group">
              <label>Transaction Name</label>
              <input type="text" placeholder="e.g. Grocery, Rent, Movie" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div class="form-group">
              <label>Amount ($)</label>
              <input type="number" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div class="form-group">
              <label>Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div class="form-group">
              <label>Tag / Category</label>
              <select value={tag} onChange={(e) => setTag(e.target.value)}>
                <option value="Food">Food</option>
                <option value="Rent">Rent</option>
                <option value="Utilities">Utilities</option>
                <option value="Shopping">Shopping</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Education">Education</option>
              </select>
            </div>
            <div class="modal-actions">
              <button class="btn-cancel" onClick={() => setShowExpenseModal(false)}>Cancel</button>
              <button class="btn-confirm expense-confirm" onClick={() => handleAddTransaction('expense')}>Add Expense</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
