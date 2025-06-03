import React from 'react';
import { Card, Title, Text } from '@tremor/react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Pie } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend
);

export default function BusinessOverview() {
  // Sample data - replace with real data from your backend
  const salesData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      label: 'Sales',
      data: [12000, 19000, 15000, 25000, 22000, 30000, 28000],
      borderColor: 'rgb(75, 192, 192)',
      tension: 0.1
    }]
  };

  const categoryData = {
    labels: ['Electronics', 'Clothing', 'Food', 'Books', 'Others'],
    datasets: [{
      data: [30, 25, 20, 15, 10],
      backgroundColor: [
        'rgb(255, 99, 132)',
        'rgb(54, 162, 235)',
        'rgb(255, 206, 86)',
        'rgb(75, 192, 192)',
        'rgb(153, 102, 255)'
      ]
    }]
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Business Overview</h1>
      
      {/* Sales Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <Title>Today's Sales</Title>
          <Text>$5,231</Text>
        </Card>
        <Card>
          <Title>This Week's Sales</Title>
          <Text>$32,451</Text>
        </Card>
        <Card>
          <Title>This Month's Sales</Title>
          <Text>$124,765</Text>
        </Card>
      </div>

      {/* Best Selling Products */}
      <Card className="mb-8">
        <Title>Best-Selling Products</Title>
        <div className="space-y-2 mt-4">
          {['Product A', 'Product B', 'Product C'].map((product, index) => (
            <div key={index} className="flex justify-between items-center">
              <Text>{product}</Text>
              <Text>Sold: {Math.floor(Math.random() * 1000)}</Text>
            </div>
          ))}
        </div>
      </Card>

      {/* Inventory Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <Card>
          <Title>Inventory Summary</Title>
          <div className="mt-4">
            <Text>Total Items: 1,234</Text>
            <Text>Categories: 15</Text>
            <Text>Total Value: $543,210</Text>
          </div>
        </Card>
        <Card>
          <Title>Stock Alert</Title>
          <div className="space-y-2 mt-4">
            {['Item X', 'Item Y', 'Item Z'].map((item, index) => (
              <div key={index} className="flex justify-between items-center text-red-500">
                <Text>{item}</Text>
                <Text>Low Stock!</Text>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Order Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <Title>Total Orders</Title>
          <Text>1,543</Text>
        </Card>
        <Card>
          <Title>Pending Orders</Title>
          <Text>245</Text>
        </Card>
        <Card>
          <Title>Delivered Orders</Title>
          <Text>1,298</Text>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <Card>
          <Title>Sales Trends</Title>
          <div className="h-80">
            <Line data={salesData} options={{ maintainAspectRatio: false }} />
          </div>
        </Card>
        <Card>
          <Title>Top Categories</Title>
          <div className="h-80">
            <Pie data={categoryData} options={{ maintainAspectRatio: false }} />
          </div>
        </Card>
      </div>

      {/* Quick KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <Title>Revenue</Title>
          <Text>$234,567</Text>
        </Card>
        <Card>
          <Title>Profit</Title>
          <Text>$45,678</Text>
        </Card>
        <Card>
          <Title>Conversion Rate</Title>
          <Text>3.2%</Text>
        </Card>
      </div>
    </div>
  );
} 