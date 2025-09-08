// src/components/Reports/Reports.js
import React, { useState, useEffect } from 'react';
import { 
  Download, 
  Calendar, 
  TrendingUp, 
  PieChart, 
  BarChart3,
  FileText,
  Mail
} from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, LineElement, PointElement } from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';


ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, LineElement, PointElement);

const Reports = ({ user }) => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reportType, setReportType] = useState('monthly');
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });
  const [reportData, setReportData] = useState(null);

  useEffect(() => {
    fetchExpensesData();
  }, []);

  useEffect(() => {
    if (expenses.length > 0) {
      generateReportData();
    }
  }, [expenses, reportType, dateRange]);

  const fetchExpensesData = async () => {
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
    const merchants = ['Starbucks', 'Uber', 'Amazon', 'Netflix', 'Whole Foods', 'Shell', 'Target', 'CVS'];
    
    return Array.from({ length: 50 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 90));
      
      return {
        id: `report-expense-${i}`,
        amount: Math.floor(Math.random() * 200) + 10,
        merchant: merchants[Math.floor(Math.random() * merchants.length)],
        category: categories[Math.floor(Math.random() * categories.length)],
        date: date.toISOString().split('T')[0],
        description: 'Sample expense item'
      };
    });
  };

  const generateReportData = () => {
    const filteredExpenses = expenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      const startDate = new Date(dateRange.start);
      const endDate = new Date(dateRange.end);
      return expenseDate >= startDate && expenseDate <= endDate;
    });

    const totalAmount = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const averageAmount = filteredExpenses.length > 0 ? totalAmount / filteredExpenses.length : 0;

    // Category breakdown
    const categoryTotals = {};
    filteredExpenses.forEach(expense => {
      categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + expense.amount;
    });

    // Monthly trend
    const monthlyTotals = {};
    filteredExpenses.forEach(expense => {
      const monthKey = expense.date.substring(0, 7); // YYYY-MM
      monthlyTotals[monthKey] = (monthlyTotals[monthKey] || 0) + expense.amount;
    });

    // Daily spending for current month
    const dailyTotals = {};
    const currentMonth = new Date().toISOString().substring(0, 7);
    filteredExpenses
      .filter(expense => expense.date.substring(0, 7) === currentMonth)
      .forEach(expense => {
        const day = expense.date.substring(8, 10);
        dailyTotals[day] = (dailyTotals[day] || 0) + expense.amount;
      });

    setReportData({
      summary: {
        totalAmount,
        averageAmount,
        transactionCount: filteredExpenses.length,
        dateRange: dateRange
      },
      categoryBreakdown: categoryTotals,
      monthlyTrend: monthlyTotals,
      dailySpending: dailyTotals,
      expenses: filteredExpenses
    });
  };

  const generatePDF = () => {
    // In a real app, you'd use a library like jsPDF
    const reportContent = `
Expense Report
${new Date().toLocaleDateString()}

Summary:
- Total Amount: ${reportData.summary.totalAmount.toFixed(2)}
- Average per Transaction: ${reportData.summary.averageAmount.toFixed(2)}
- Total Transactions: ${reportData.summary.transactionCount}
- Date Range: ${dateRange.start} to ${dateRange.end}

Category Breakdown:
${Object.entries(reportData.categoryBreakdown)
  .map(([category, amount]) => `- ${category}: ${amount.toFixed(2)}`)
  .join('\n')}
    `;

    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expense-report-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const sendEmailReport = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || '/api'}/send-report`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.signInUserSession?.accessToken?.jwtToken || ''}`
        },
        body: JSON.stringify({
          email: user?.attributes?.email,
          reportData: reportData,
          dateRange: dateRange
        })
      });

      if (response.ok) {
        alert('Report sent to your email successfully!');
      } else {
        alert('Report generated! (Email sending would work with SES integration)');
      }
    } catch (error) {
      console.error('Error sending email report:', error);
      alert('Demo: Report would be sent via AWS SES');
    }
  };

  if (loading) {
    return (
      <div className="reports-loading">
        <div className="loading-spinner"></div>
        <p>Loading report data...</p>
      </div>
    );
  }

  const categoryChartData = reportData ? {
    labels: Object.keys(reportData.categoryBreakdown),
    datasets: [{
      data: Object.values(reportData.categoryBreakdown),
      backgroundColor: [
        'rgba(239, 68, 68, 0.8)',
        'rgba(34, 197, 94, 0.8)',
        'rgba(249, 115, 22, 0.8)',
        'rgba(168, 85, 247, 0.8)',
        'rgba(6, 182, 212, 0.8)',
        'rgba(245, 158, 11, 0.8)'
      ],
      borderWidth: 2,
      borderColor: '#ffffff'
    }]
  } : null;

  const trendChartData = reportData ? {
    labels: Object.keys(reportData.monthlyTrend).sort(),
    datasets: [{
      label: 'Monthly Spending',
      data: Object.keys(reportData.monthlyTrend).sort().map(key => reportData.monthlyTrend[key]),
      borderColor: 'rgba(59, 130, 246, 1)',
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      borderWidth: 2,
      fill: true,
      tension: 0.4
    }]
  } : null;

  return (
    <div className="reports">
      <div className="reports-header">
        <h2>Expense Reports</h2>
        <p>Generate detailed insights about your spending patterns</p>
      </div>

      {/* Report Controls */}
      <div className="report-controls">
        <div className="control-group">
          <label htmlFor="reportType">Report Type</label>
          <select
            id="reportType"
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
          >
            <option value="monthly">Monthly Report</option>
            <option value="quarterly">Quarterly Report</option>
            <option value="yearly">Yearly Report</option>
            <option value="custom">Custom Range</option>
          </select>
        </div>

        <div className="control-group">
          <label htmlFor="startDate">Start Date</label>
          <input
            type="date"
            id="startDate"
            value={dateRange.start}
            onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
          />
        </div>

        <div className="control-group">
          <label htmlFor="endDate">End Date</label>
          <input
            type="date"
            id="endDate"
            value={dateRange.end}
            onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
          />
        </div>

        <div className="report-actions">
          <button onClick={generatePDF} className="action-button">
            <Download size={16} /> Download PDF
          </button>
          <button onClick={sendEmailReport} className="action-button">
            <Mail size={16} /> Email Report
          </button>
        </div>
      </div>

      {reportData && (
        <>
          {/* Summary Cards */}
          <div className="report-summary">
            <div className="summary-card">
              <div className="summary-icon">
                <TrendingUp size={24} />
              </div>
              <div className="summary-content">
                <h3>Total Spent</h3>
                <p className="summary-value">${reportData.summary.totalAmount.toFixed(2)}</p>
              </div>
            </div>

            <div className="summary-card">
              <div className="summary-icon">
                <BarChart3 size={24} />
              </div>
              <div className="summary-content">
                <h3>Average Transaction</h3>
                <p className="summary-value">${reportData.summary.averageAmount.toFixed(2)}</p>
              </div>
            </div>

            <div className="summary-card">
              <div className="summary-icon">
                <FileText size={24} />
              </div>
              <div className="summary-content">
                <h3>Total Transactions</h3>
                <p className="summary-value">{reportData.summary.transactionCount}</p>
              </div>
            </div>

            <div className="summary-card">
              <div className="summary-icon">
                <Calendar size={24} />
              </div>
              <div className="summary-content">
                <h3>Report Period</h3>
                <p className="summary-value">
                  {Math.ceil((new Date(dateRange.end) - new Date(dateRange.start)) / (1000 * 60 * 60 * 24))} days
                </p>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="report-charts">
            <div className="chart-card">
              <h3><PieChart size={20} /> Spending by Category</h3>
              <div className="chart-container">
                {categoryChartData && <Doughnut data={categoryChartData} />}
              </div>
            </div>

            <div className="chart-card">
              <h3><TrendingUp size={20} /> Monthly Trend</h3>
              <div className="chart-container">
                {trendChartData && <Line data={trendChartData} />}
              </div>
            </div>
          </div>

          {/* Category Breakdown Table */}
          <div className="category-breakdown">
            <h3>Category Breakdown</h3>
            <div className="breakdown-table">
              <div className="table-header">
                <span>Category</span>
                <span>Amount</span>
                <span>Percentage</span>
              </div>
              {Object.entries(reportData.categoryBreakdown)
                .sort(([,a], [,b]) => b - a)
                .map(([category, amount]) => {
                  const percentage = (amount / reportData.summary.totalAmount * 100).toFixed(1);
                  return (
                    <div key={category} className="table-row">
                      <span className="category-name">{category}</span>
                      <span className="category-amount">${amount.toFixed(2)}</span>
                      <span className="category-percentage">{percentage}%</span>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Top Expenses */}
          <div className="top-expenses">
            <h3>Largest Expenses</h3>
            <div className="expense-items">
              {reportData.expenses
                .sort((a, b) => b.amount - a.amount)
                .slice(0, 5)
                .map(expense => (
                  <div key={expense.id} className="expense-item">
                    <div className="expense-details">
                      <h4>{expense.merchant}</h4>
                      <p>{expense.category} • {new Date(expense.date).toLocaleDateString()}</p>
                    </div>
                    <div className="expense-amount">
                      ${expense.amount.toFixed(2)}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Reports;