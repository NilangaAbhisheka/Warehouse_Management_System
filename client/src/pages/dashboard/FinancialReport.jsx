import React, { useState, useEffect } from 'react';
import { DateRangePicker } from 'react-date-range';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { FaDownload, FaFilePdf, FaChartLine } from 'react-icons/fa';
import axios from 'axios';
import { format } from 'date-fns';
import { enUS } from 'date-fns/locale';

const FinancialReport = () => {
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().setMonth(new Date().getMonth() - 1)),
    endDate: new Date(),
    key: 'selection'
  });
  const [activeTab, setActiveTab] = useState('profit-loss');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reportData, setReportData] = useState({
    profitLoss: null,
    balanceSheet: null,
    cashFlow: null
  });

  const fetchReportData = async () => {
    setLoading(true);
    setError(null);
    try {
      const { startDate, endDate } = dateRange;
      const params = {
        startDate: format(startDate, 'yyyy-MM-dd'),
        endDate: format(endDate, 'yyyy-MM-dd')
      };

      const [profitLoss, balanceSheet, cashFlow] = await Promise.all([
        axios.get('/api/financial-report/profit-loss', { params }),
        axios.get('/api/financial-report/balance-sheet', { params }),
        axios.get('/api/financial-report/cash-flow', { params })
      ]);

      setReportData({
        profitLoss: profitLoss.data.data,
        balanceSheet: balanceSheet.data.data,
        cashFlow: cashFlow.data.data
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch report data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, [dateRange]);

  const generatePDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    
    // Add header
    doc.setFontSize(20);
    doc.text('Financial Report', pageWidth / 2, 20, { align: 'center' });
    doc.setFontSize(12);
    doc.text(`Period: ${format(dateRange.startDate, 'MMM dd, yyyy')} - ${format(dateRange.endDate, 'MMM dd, yyyy')}`, pageWidth / 2, 30, { align: 'center' });

    // Add content based on active tab
    let yPos = 50;
    const data = reportData[activeTab];
    
    if (!data) {
      doc.setFontSize(14);
      doc.text('No data available for the selected period', pageWidth / 2, yPos, { align: 'center' });
      doc.save(`financial-report-${activeTab}-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
      return;
    }
    
    if (activeTab === 'profit-loss') {
      doc.setFontSize(16);
      doc.text('Profit and Loss Statement', pageWidth / 2, yPos, { align: 'center' });
      yPos += 20;

      const tableData = [
        ['Revenue', formatCurrency(data.revenue || 0)],
        ['Cost of Goods Sold', formatCurrency(data.cogs || 0)],
        ['Gross Profit', formatCurrency(data.grossProfit || 0)],
        ['Operating Expenses', formatCurrency(data.operatingExpenses || 0)],
        ['Net Operating Income', formatCurrency(data.netOperatingIncome || 0)],
        ['Net Income', formatCurrency(data.netIncome || 0)]
      ];

      doc.autoTable({
        startY: yPos,
        head: [['Item', 'Amount']],
        body: tableData,
        theme: 'grid'
      });
    } else if (activeTab === 'balance-sheet') {
      doc.setFontSize(16);
      doc.text('Balance Sheet', pageWidth / 2, yPos, { align: 'center' });
      yPos += 20;

      const tableData = [
        ['Assets', formatCurrency(data.assets || 0)],
        ['Liabilities', formatCurrency(data.liabilities || 0)],
        ['Equity', formatCurrency(data.equity || 0)]
      ];

      doc.autoTable({
        startY: yPos,
        head: [['Item', 'Amount']],
        body: tableData,
        theme: 'grid'
      });
    } else if (activeTab === 'cash-flow') {
      doc.setFontSize(16);
      doc.text('Statement of Cash Flows', pageWidth / 2, yPos, { align: 'center' });
      yPos += 20;

      const tableData = [
        ['Operating Activities', formatCurrency(data.operatingActivities || 0)],
        ['Investing Activities', formatCurrency(data.investingActivities || 0)],
        ['Financing Activities', formatCurrency(data.financingActivities || 0)],
        ['Net Cash Flow', formatCurrency(data.netCashFlow || 0)]
      ];

      doc.autoTable({
        startY: yPos,
        head: [['Item', 'Amount']],
        body: tableData,
        theme: 'grid'
      });
    }

    // Add footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(10);
      doc.text(`Page ${i} of ${pageCount}`, pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
    }

    doc.save(`financial-report-${activeTab}-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const renderReportContent = () => {
    if (loading) {
      return <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>;
    }

    if (error) {
      return <div className="text-red-500 text-center p-4">{error}</div>;
    }

    const data = reportData[activeTab];
    if (!data) return null;

    switch (activeTab) {
      case 'profit-loss':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2">Revenue</h3>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(data.revenue)}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2">Cost of Goods Sold</h3>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(data.cogs)}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2">Gross Profit</h3>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(data.grossProfit)}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2">Operating Expenses</h3>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(data.operatingExpenses)}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2">Net Operating Income</h3>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(data.netOperatingIncome)}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2">Net Income</h3>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(data.netIncome)}</p>
              </div>
            </div>
          </div>
        );

      case 'balance-sheet':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2">Assets</h3>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(data.assets)}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2">Liabilities</h3>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(data.liabilities)}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2">Equity</h3>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(data.equity)}</p>
              </div>
            </div>
          </div>
        );

      case 'cash-flow':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2">Operating Activities</h3>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(data.operatingActivities)}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2">Investing Activities</h3>
                <p className="text-2xl font-bold text-purple-600">{formatCurrency(data.investingActivities)}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2">Financing Activities</h3>
                <p className="text-2xl font-bold text-indigo-600">{formatCurrency(data.financingActivities)}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2">Net Cash Flow</h3>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(data.netCashFlow)}</p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Financial Report</h1>
        <div className="flex gap-4">
          <DateRangePicker
            ranges={[dateRange]}
            onChange={item => setDateRange(item.selection)}
            months={1}
            direction="horizontal"
            showSelectionPreview={true}
            moveRangeOnFirstSelection={false}
            locale={enUS}
            rangeColors={['#3b82f6']}
            showDateDisplay={true}
            showMonthAndYearPickers={true}
            staticRanges={[]}
            inputRanges={[]}
          />
          <button
            onClick={generatePDF}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            <FaFilePdf /> Export PDF
          </button>
        </div>
      </div>

      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('profit-loss')}
              className={`${
                activeTab === 'profit-loss'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
            >
              Profit & Loss
            </button>
            <button
              onClick={() => setActiveTab('balance-sheet')}
              className={`${
                activeTab === 'balance-sheet'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
            >
              Balance Sheet
            </button>
            <button
              onClick={() => setActiveTab('cash-flow')}
              className={`${
                activeTab === 'cash-flow'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
            >
              Cash Flow
            </button>
          </nav>
        </div>
      </div>

      {renderReportContent()}
    </div>
  );
};

export default FinancialReport; 