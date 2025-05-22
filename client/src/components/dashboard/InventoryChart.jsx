import React, { useState, useEffect } from 'react';
import { Card } from 'react-bootstrap';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { useProduct } from '../../context/product/ProductContext';
import Spinner from '../layout/Spinner';

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend);

const InventoryChart = () => {
  const { products, loading, getProducts } = useProduct();
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: []
  });
  
  useEffect(() => {
    // Fetch products if they haven't been fetched yet
    if (products.length === 0) {
      getProducts();
    }
    
    // Process data for the chart
    if (products.length > 0) {
      // Group products by category and count quantities
      const categoryCounts = products.reduce((acc, product) => {
        const category = product.category || 'Uncategorized';
        if (!acc[category]) {
          acc[category] = 0;
        }
        acc[category] += product.quantity;
        return acc;
      }, {});
      
      // Prepare data for Chart.js
      const labels = Object.keys(categoryCounts);
      const data = Object.values(categoryCounts);
      
      // Generate colors
      const backgroundColors = [
        'rgba(54, 162, 235, 0.7)',
        'rgba(255, 99, 132, 0.7)',
        'rgba(255, 206, 86, 0.7)',
        'rgba(75, 192, 192, 0.7)',
        'rgba(153, 102, 255, 0.7)',
        'rgba(255, 159, 64, 0.7)',
        'rgba(199, 199, 199, 0.7)',
      ];
      
      setChartData({
        labels,
        datasets: [
          {
            data,
            backgroundColor: backgroundColors.slice(0, labels.length),
            borderColor: backgroundColors.map(color => color.replace('0.7', '1')),
            borderWidth: 1,
          },
        ],
      });
    }
  }, [products, getProducts]);
  
  if (loading && products.length === 0) {
    return <Spinner />;
  }
  
  return (
    <Card className="shadow-sm h-100">
      <Card.Header className="bg-primary text-white">
        <div className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Inventory by Category</h5>
          <i className="fas fa-chart-pie"></i>
        </div>
      </Card.Header>
      <Card.Body className="d-flex align-items-center justify-content-center">
        {products.length > 0 ? (
          <div style={{ width: '100%', maxWidth: '300px' }}>
            <Pie 
              data={chartData} 
              options={{
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                  legend: {
                    position: 'bottom',
                    labels: {
                      boxWidth: 15
                    }
                  },
                  tooltip: {
                    callbacks: {
                      label: (context) => {
                        const label = context.label || '';
                        const value = context.raw || 0;
                        const total = context.dataset.data.reduce((a, b) => a + b, 0);
                        const percentage = Math.round((value / total) * 100);
                        return `${label}: ${value} units (${percentage}%)`;
                      }
                    }
                  }
                }
              }}
            />
          </div>
        ) : (
          <p>No inventory data available</p>
        )}
      </Card.Body>
    </Card>
  );
};

export default InventoryChart; 