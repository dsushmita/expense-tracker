// src/components/Expenses/ExpenseList.js
import React, { useState, useEffect } from 'react';
import { Search, Filter, Edit, Trash2, Download, Calendar } from 'lucide-react';


const ExpenseList = ({ user }) => {
  const [expenses, setExpenses] = useState([]);
  const [filteredExpenses, setFilteredExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('All');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');

  const categories = ['All', 'Food & Dining', 'Transportation', 'Shopping', 'Entertainment', 'Utilities', 'Healthcare', 'Travel', 'Education', 'Other'];
  const dateOptions = ['All', 'Today', 'This Week', 'This Month', 'Last Month'];

  useEffect(() => {
    fetchExpenses();
  }, []);

  useEffect(() => {
    filterAndSortExpenses();
  }, [expenses, searchTerm, categoryFilter, dateFilter, sortBy, sortOrder]);

  const fetchExpenses = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || '/api'}/expenses`, {
        headers: {
          'Authorization': `Bearer ${user?.signInUserSession?.accessToken?.jwtToken || ''}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setExpenses(data.expenses || []);
      } else {
        // Use mock data for development
        const mockExpenses = generateMockExpenses();
        setExpenses(mockExpenses);
      }
    } catch (error) {
      console.error('Error fetching expenses:', error);
      const mockExpenses = generateMockExpenses();
      setExpenses(mockExpenses);
    } finally {
      setLoading(false);
    }
  };

  const generateMockExpenses = () => {
    const categories = ['Food & Dining', 'Transportation', 'Shopping', 'Entertainment', 'Utilities', 'Healthcare'];
    const merchants = ['Starbucks', 'Uber', 'Amazon', 'Netflix', 'Whole Foods', 'Shell', 'Target', 'CVS', 'Walmart', 'Spotify'];
    
    return Array.from({ length: 25 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 60));
      
      return {
        id: `expense-${i}`,
        amount: Math.floor(Math.random() * 300) + 5,
        merchant: merchants[Math.floor(Math.random() * merchants.length)],
        category: categories[Math.floor(Math.random() * categories.length)],
        date: date.toISOString().split('T')[0],
        description: `Purchase from ${merchants[Math.floor(Math.random() * merchants.length)]}`,
        notes: Math.random() > 0.7 ? 'Business expense' : ''
      };
    });
  };

  const filterAndSortExpenses = () => {
    let filtered = [...expenses];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(expense =>
        expense.merchant.toLowerCase().includes(searchTerm.toLowerCase()) ||
        expense.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        expense.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply category filter
    if (categoryFilter !== 'All') {
      filtered = filtered.filter(expense => expense.category === categoryFilter);
    }

    // Apply date filter
    if (dateFilter !== 'All') {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      
      filtered = filtered.filter(expense => {
        const expenseDate = new Date(expense.date);
        
        switch (dateFilter) {
          case 'Today':
            return expenseDate >= today;
          case 'This Week':
            const weekStart = new Date(today);
            weekStart.setDate(today.getDate() - today.getDay());
            return expenseDate >= weekStart;
          case 'This Month':
            return expenseDate.getMonth() === now.getMonth() && expenseDate.getFullYear() === now.getFullYear();
          case 'Last Month':
            const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
            return expenseDate >= lastMonth && expenseDate <= lastMonthEnd;
          default:
            return true;
        }
      });
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'amount':
          aValue = a.amount;
          bValue = b.amount;
          break;
        case 'merchant':
          aValue = a.merchant.toLowerCase();
          bValue = b.merchant.toLowerCase();
          break;
        case 'category':
          aValue = a.category.toLowerCase();
          bValue = b.category.toLowerCase();
          break;
        case 'date':
        default:
          aValue = new Date(a.date);
          bValue = new Date(b.date);
          break;
      }
      
      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    setFilteredExpenses(filtered);
  };

  const handleDelete = async (expenseId) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      try {
        const response = await fetch(`${process.env.REACT_APP_API_URL || '/api'}/expenses/${expenseId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${user?.signInUserSession?.accessToken?.jwtToken || ''}`
          }
        });

        if (response.ok) {
          setExpenses(expenses.filter(e => e.id !== expenseId));
        } else {
          // For demo purposes
          setExpenses(expenses.filter(e => e.id !== expenseId));
        }
      } catch (error) {
        console.error('Error deleting expense:', error);
        alert('Failed to delete expense');
      }
    }
  };

  const exportExpenses = () => {
    const csvContent = [
      ['Date', 'Merchant', 'Category', 'Amount', 'Description', 'Notes'],
      ...filteredExpenses.map(expense => [
        expense.date,
        expense.merchant,
        expense.category,
        expense.amount,
        expense.description || '',
        expense.notes || ''
      ])
    ].map(row => row.map(field => `"${field}"`).join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expenses-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const totalAmount = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  if (loading) {
    return (
      <div className="expense-list-loading">
        <div className="loading-spinner"></div>
        <p>Loading your expenses...</p>
      </div>
    );
  }

  return (
    <div className="expense-list">
      <div className="expense-list-header">
        <div className="header-content">
          <h2>Your Expenses</h2>
          <p>{filteredExpenses.length} expenses • Total: ${totalAmount.toFixed(2)}</p>
        </div>
        <button onClick={exportExpenses} className="export-button">
          <Download size={16} /> Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-bar">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search expenses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-controls">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          >
            {dateOptions.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="date">Sort by Date</option>
            <option value="amount">Sort by Amount</option>
            <option value="merchant">Sort by Merchant</option>
            <option value="category">Sort by Category</option>
          </select>

          <button
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="sort-order-button"
          >
            {sortOrder === 'asc' ? '↑' : '↓'}
          </button>
        </div>
      </div>

      {/* Expense List */}
      <div className="expenses-container">
        {filteredExpenses.length === 0 ? (
          <div className="no-expenses">
            <p>No expenses found matching your filters.</p>
            <button onClick={() => {
              setSearchTerm('');
              setCategoryFilter('All');
              setDateFilter('All');
            }}>
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="expenses-grid">
            {filteredExpenses.map(expense => (
              <div key={expense.id} className="expense-card">
                <div className="expense-card-header">
                  <h3>{expense.merchant}</h3>
                  <div className="expense-actions">
                    <button className="action-button edit">
                      <Edit size={16} />
                    </button>
                    <button 
                      className="action-button delete"
                      onClick={() => handleDelete(expense.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                
                <div className="expense-card-body">
                  <div className="expense-amount">
                    ${expense.amount.toFixed(2)}
                  </div>
                  <div className="expense-category">
                    {expense.category}
                  </div>
                  <div className="expense-date">
                    <Calendar size={14} />
                    {new Date(expense.date).toLocaleDateString()}
                  </div>
                  {expense.description && (
                    <div className="expense-description">
                      {expense.description}
                    </div>
                  )}
                  {expense.notes && (
                    <div className="expense-notes">
                      <strong>Notes:</strong> {expense.notes}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ExpenseList;