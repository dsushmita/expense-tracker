// src/components/Dashboard/Dashboard.js
import React, { useState, useEffect } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Link } from 'react-router-dom';
import { TrendingUp, DollarSign, Receipt, Calendar } from 'lucide-react';
import './Dashboard.css';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const Dashboard = ({ user }) => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalSpent: 0,
    monthlySpent: 0,
    totalExpenses: 0,
    categories: 0
  });
  const [chartData, setChartData] = useState({
    monthly: {},
    categories: {}
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Replace with actual API call when backend is ready
      const response = await fetch(`${process.env.REACT_APP_API_URL || '/api'}/expenses`, {
        headers: {
          'Authorization': `Bearer ${user?.signInUserSession?.accessToken?.jwtToken || ''}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setExpenses(data.expenses || []);
        processData(data.expenses || []);
      } else {
        // Use mock data for development
        const mockExpenses = generateMockData();
        setExpenses(mockExpenses);
        processData(mockExpenses);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // Use mock data as fallback
      const mockExpenses = generateMockData();
      setExpenses(mockExpenses);
      processData(mockExpenses);
    } finally {
      setLoading(false);
    }
  };

  const generateMockData = () => {
    const categories = ['Food & Dining', 'Transportation', 'Shopping', 'Entertainment', 'Utilities', 'Healthcare'];
    const merchants = ['Starbucks', 'Uber', 'Amazon', 'Netflix', 'Whole Foods', 'Shell', 'Target', 'CVS'];
    
    return Array.from({ length: 15 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 30));
      
      return {
        id: `mock-${i}`,
        amount: Math.floor(Math.random() * 200) + 10,
        category: categories[Math.floor(Math.random() * categories.length)],
        merchant: merchants[Math.floor(Math.random() * merchants.length)],
        date: date.toISOString().split('T')[0],
        description: 'Sample expense item'
      };
    });
  };

  const processData = (expenseList) => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    // Calculate stats
    const total = expenseList.reduce((sum, expense) => sum + expense.amount, 0);
    const monthlyExpenses = expenseList.filter(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
    });
    const monthlyTotal = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);

    setStats({
      totalSpent: total,
      monthlySpent: monthlyTotal,
      totalExpenses: expenseList.length,
      categories: [...new Set(expenseList.map(e => e.category))].length
    });

    // Process chart data
    const monthlyData = processMonthlyData(expenseList);
    const categoryData = processCategoryData(expenseList);

    setChartData({
      monthly: monthlyData,
      categories: categoryData
    });
  };

  const processMonthlyData = (expenseList) => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyTotals = {};

    // Initialize last 6 months
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthKey = `${monthNames[date.getMonth()]} ${date.getFullYear()}`;
      monthlyTotals[monthKey] = 0;
    }

    // Aggregate expenses by month
    expenseList.forEach(expense => {
      const date = new Date(expense.date);
      const monthKey = `${monthNames[date.getMonth()]} ${date.getFullYear()}`;
      if (monthlyTotals.hasOwnProperty(monthKey)) {
        monthlyTotals[monthKey] += expense.amount;
      }
    });

    return {
      labels: Object.keys(monthlyTotals),
      datasets: [{
        label: 'Monthly Spending',
        data: Object.values(monthlyTotals),
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 1,
        borderRadius: 4
      }]
    };
  };

  const processCategoryData = (expenseList) => {
    const categoryTotals = {};
    
    expenseList.forEach(expense => {
      categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + expense.amount;
    });

    const colors = [
      'rgba(239, 68, 68, 0.8)',   // Red
      'rgba(34, 197, 94, 0.8)',   // Green
      'rgba(249, 115, 22, 0.8)',  // Orange
      'rgba(168, 85, 247, 0.8)',  // Purple
      'rgba(6, 182, 212, 0.8)',   // Cyan
      'rgba(245, 158, 11, 0.8)'   // Amber
    ];

    return {
      labels: Object.keys(categoryTotals),
      datasets: [{
        data: Object.values(categoryTotals),
        backgroundColor: colors.slice(0, Object.keys(categoryTotals).length),
        borderWidth: 2,
        borderColor: '#ffffff'
      }]
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            return `$${context.parsed.y.toFixed(2)}`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value) {
            return '$' + value;
          }
        }
      }
    }
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = ((context.parsed / total) * 100).toFixed(1);
            return `${context.label}: $${context.parsed.toFixed(2)} (${percentage}%)`;
          }
        }
      }
    }
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Welcome back, {user?.attributes?.email || 'User'}!</p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <DollarSign size={24} />
          </div>
          <div className="stat-content">
            <h3>Total Spent</h3>
            <p className="stat-value">${stats.totalSpent.toFixed(2)}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Calendar size={24} />
          </div>
          <div className="stat-content">
            <h3>This Month</h3>
            <p className="stat-value">${stats.monthlySpent.toFixed(2)}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Receipt size={24} />
          </div>
          <div className="stat-content">
            <h3>Total Expenses</h3>
            <p className="stat-value">{stats.totalExpenses}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <TrendingUp size={24} />
          </div>
          <div className="stat-content">
            <h3>Categories</h3>
            <p className="stat-value">{stats.categories}</p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="chart-card">
          <h3>Monthly Spending Trend</h3>
          <div className="chart-container">
            {chartData.monthly.labels ? (
              <Bar data={chartData.monthly} options={chartOptions} />
            ) : (
              <div className="chart-placeholder">No data available</div>
            )}
          </div>
        </div>

        <div className="chart-card">
          <h3>Spending by Category</h3>
          <div className="chart-container">
            {chartData.categories.labels && chartData.categories.labels.length > 0 ? (
              <Doughnut data={chartData.categories} options={doughnutOptions} />
            ) : (
              <div className="chart-placeholder">No data available</div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <div className="action-grid">
          <Link to="/upload" className="action-card">
            <div className="action-icon">📷</div>
            <h4>Upload Receipt</h4>
            <p>Scan a new receipt with AI processing</p>
          </Link>

          <Link to="/expenses" className="action-card">
            <div className="action-icon">📝</div>
            <h4>View Expenses</h4>
            <p>Browse and manage all your expenses</p>
          </Link>

          <Link to="/reports" className="action-card">
            <div className="action-icon">📊</div>
            <h4>Generate Report</h4>
            <p>Create detailed expense reports</p>
          </Link>
        </div>
      </div>

      {/* Recent Expenses */}
      {expenses.length > 0 && (
        <div className="recent-expenses">
          <div className="section-header">
            <h3>Recent Expenses</h3>
            <Link to="/expenses" className="view-all-link">View All</Link>
          </div>
          <div className="expenses-preview">
            {expenses.slice(0, 5).map(expense => (
              <div key={expense.id} className="expense-item">
                <div className="expense-info">
                  <h4>{expense.merchant}</h4>
                  <p className="expense-category">{expense.category}</p>
                  <p className="expense-date">{new Date(expense.date).toLocaleDateString()}</p>
                </div>
                <div className="expense-amount">
                  ${expense.amount.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;