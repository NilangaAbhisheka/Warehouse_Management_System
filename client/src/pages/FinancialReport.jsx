import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { FaDownload, FaFileExcel, FaFilePdf, FaChartLine } from 'react-icons/fa';
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';

const FinancialReport = () => {
  const [timeFilter, setTimeFilter] = useState('monthly');
  
  // Sample data - replace with actual data from your backend
  const financialData = {
    revenue: [
      { month: 'Jan', revenue: 50000, expenses: 30000 },
      { month: 'Feb', revenue: 55000, expenses: 32000 },
      { month: 'Mar', revenue: 60000, expenses: 35000 },
      // Add more months...
    ],
    expenseCategories: {
      Staff: 15000,
      Rent: 5000,
      Marketing: 3000,
      'Inventory Procurement': 7000,
      Utilities: 2000,
    },
    taxes: {
      GST: 5000,
      VAT: 3000,
      'Other Taxes': 2000,
    }
  };

  const calculateProfits = () => {
    const totalRevenue = financialData.revenue.reduce((sum, item) => sum + item.revenue, 0);
    const totalExpenses = financialData.revenue.reduce((sum, item) => sum + item.expenses, 0);
    const grossProfit = totalRevenue - totalExpenses;
    const netProfit = grossProfit - Object.values(financialData.taxes).reduce((sum, tax) => sum + tax, 0);
    
    return {
      gross: grossProfit,
      net: netProfit,
      margin: ((netProfit / totalRevenue) * 100).toFixed(2)
    };
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text('Financial Report', 20, 10);
    // Add more content to PDF
    doc.save('financial-report.pdf');
  };

  const exportToExcel = () => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(financialData.revenue);
    XLSX.utils.book_append_sheet(wb, ws, 'Financial Data');
    XLSX.writeFile(wb, 'financial-report.xlsx');
  };

  const profits = calculateProfits();

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Financial Report</h1>
        <div className="flex gap-4">
          <select
            className="border rounded-md p-2"
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
          <button
            onClick={exportToPDF}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md"
          >
            <FaFilePdf /> Export PDF
          </button>
          <button
            onClick={exportToExcel}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-md"
          >
            <FaFileExcel /> Export Excel
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Charts Section */}
        <div className="space-y-6">
          <div className="bg-white p-4 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Revenue vs Expenses</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={financialData.revenue}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="revenue" fill="#4CAF50" />
                <Bar dataKey="expenses" fill="#f44336" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white p-4 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Monthly Trend</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={financialData.revenue}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#2196F3" />
                <Line type="monotone" dataKey="expenses" stroke="#FF9800" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Summary Section */}
        <div className="space-y-6">
          <div className="bg-white p-4 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Profit Summary</h2>
            <div className="space-y-4">
              <div>
                <p className="text-gray-600">Gross Profit</p>
                <p className="text-2xl font-bold">${profits.gross.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-gray-600">Net Profit</p>
                <p className="text-2xl font-bold">${profits.net.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-gray-600">Profit Margin</p>
                <p className="text-2xl font-bold">{profits.margin}%</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Expense Categories</h2>
            <div className="space-y-2">
              {Object.entries(financialData.expenseCategories).map(([category, amount]) => (
                <div key={category} className="flex justify-between">
                  <span>{category}</span>
                  <span>${amount.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Tax Summary</h2>
            <div className="space-y-2">
              {Object.entries(financialData.taxes).map(([taxType, amount]) => (
                <div key={taxType} className="flex justify-between">
                  <span>{taxType}</span>
                  <span>${amount.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinancialReport; 