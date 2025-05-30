import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import InventoryAlerts from '../../components/inventory/InventoryAlerts';
import { AuthContext } from '../../context/auth/AuthContext';
import axios from 'axios';

// Mock axios
vi.mock('axios');

describe('InventoryAlerts Component', () => {
  const mockLowStockProducts = [
    { 
      _id: '1', 
      productId: 'SNACK-001', 
      name: 'Potato Chips', 
      category: 'Chips',
      quantity: 50,
      reorderLevel: 100,
      price: 2.99,
      unit: 'pcs'
    },
    { 
      _id: '2', 
      productId: 'SNACK-002', 
      name: 'Chocolate Bar', 
      category: 'Candy',
      quantity: 25,
      reorderLevel: 75,
      price: 1.99,
      unit: 'pcs'
    },
    { 
      _id: '3', 
      productId: 'SNACK-003', 
      name: 'Energy Drink', 
      category: 'Beverages',
      quantity: 10,
      reorderLevel: 50,
      price: 3.49,
      unit: 'bottles'
    }
  ];

  const mockExpiringProducts = [
    {
      _id: '4',
      productId: 'SNACK-004',
      name: 'Yogurt Snack',
      category: 'Dairy',
      quantity: 80,
      expirationDate: new Date(new Date().setDate(new Date().getDate() + 3)), // 3 days from now
      price: 1.49,
      unit: 'pcs'
    },
    {
      _id: '5',
      productId: 'SNACK-005',
      name: 'Fruit Juice',
      category: 'Beverages',
      quantity: 45,
      expirationDate: new Date(new Date().setDate(new Date().getDate() + 5)), // 5 days from now
      price: 2.29,
      unit: 'bottles'
    }
  ];

  const authContextValue = {
    user: { 
      _id: '123', 
      name: 'Warehouse Manager', 
      role: 'warehouse_manager' 
    },
    isAuthenticated: true
  };

  beforeEach(() => {
    vi.resetAllMocks();
    
    // Mock API responses
    axios.get.mockImplementation((url) => {
      if (url === '/api/products/low-stock') {
        return Promise.resolve({ data: mockLowStockProducts });
      } else if (url === '/api/products/expiring-soon') {
        return Promise.resolve({ data: mockExpiringProducts });
      }
      return Promise.reject(new Error('Not found'));
    });
  });

  it('renders the inventory alerts component', async () => {
    render(
      <AuthContext.Provider value={authContextValue}>
        <InventoryAlerts />
      </AuthContext.Provider>
    );
    
    expect(screen.getByText(/Inventory Alerts/i)).toBeInTheDocument();
    
    await waitFor(() => {
      expect(axios.get).toHaveBeenCalledWith('/api/products/low-stock');
      expect(axios.get).toHaveBeenCalledWith('/api/products/expiring-soon');
    });
  });

  it('displays low stock products', async () => {
    render(
      <AuthContext.Provider value={authContextValue}>
        <InventoryAlerts />
      </AuthContext.Provider>
    );
    
    await waitFor(() => {
      expect(screen.getByText(/Low Stock Items/i)).toBeInTheDocument();
      expect(screen.getByText('Potato Chips')).toBeInTheDocument();
      expect(screen.getByText('Chocolate Bar')).toBeInTheDocument();
      expect(screen.getByText('Energy Drink')).toBeInTheDocument();
    });
    
    // Check if quantities are displayed
    await waitFor(() => {
      expect(screen.getByText('50/100')).toBeInTheDocument();
      expect(screen.getByText('25/75')).toBeInTheDocument();
      expect(screen.getByText('10/50')).toBeInTheDocument();
    });
  });

  it('displays expiring products', async () => {
    render(
      <AuthContext.Provider value={authContextValue}>
        <InventoryAlerts />
      </AuthContext.Provider>
    );
    
    await waitFor(() => {
      expect(screen.getByText(/Expiring Soon/i)).toBeInTheDocument();
      expect(screen.getByText('Yogurt Snack')).toBeInTheDocument();
      expect(screen.getByText('Fruit Juice')).toBeInTheDocument();
    });
    
    // Check if expiration dates are displayed
    await waitFor(() => {
      // Expecting to find text like "Expires in 3 days" and "Expires in 5 days"
      expect(screen.getByText(/Expires in 3 days/i)).toBeInTheDocument();
      expect(screen.getByText(/Expires in 5 days/i)).toBeInTheDocument();
    });
  });

  it('shows correct severity indicators for low stock', async () => {
    render(
      <AuthContext.Provider value={authContextValue}>
        <InventoryAlerts />
      </AuthContext.Provider>
    );
    
    await waitFor(() => {
      // First check that all products are in the document
      expect(screen.getByText('Potato Chips')).toBeInTheDocument();
      expect(screen.getByText('Chocolate Bar')).toBeInTheDocument();
      expect(screen.getByText('Energy Drink')).toBeInTheDocument();

      // Find each alert container by getting a node that contains the product name and closest div
      const potatoChipsElement = screen.getByText('Potato Chips');
      const chocolateBarElement = screen.getByText('Chocolate Bar');
      const energyDrinkElement = screen.getByText('Energy Drink');

      // Then find their closest alert-item ancestor
      const potatoChipsAlert = potatoChipsElement.closest('.alert-item');
      const chocolateBarAlert = chocolateBarElement.closest('.alert-item');
      const energyDrinkAlert = energyDrinkElement.closest('.alert-item');

      // Verify these elements exist
      expect(potatoChipsAlert).not.toBeNull();
      expect(chocolateBarAlert).not.toBeNull();
      expect(energyDrinkAlert).not.toBeNull();
      
      // Potato Chips (50/100) - 50% of reorder level - Warning severity
      expect(potatoChipsAlert.classList.contains('alert-warning')).toBeTruthy();
      
      // Chocolate Bar (25/75) - 33% of reorder level - Danger severity (not Warning)
      expect(chocolateBarAlert.classList.contains('alert-danger')).toBeTruthy();
      
      // Energy Drink (10/50) - 20% of reorder level - Critical severity
      expect(energyDrinkAlert.classList.contains('alert-critical')).toBeTruthy();
    });
  });

  it('shows correct severity indicators for expiring products', async () => {
    render(
      <AuthContext.Provider value={authContextValue}>
        <InventoryAlerts />
      </AuthContext.Provider>
    );
    
    await waitFor(() => {
      // Find each alert container
      const yogurtElement = screen.getByText('Yogurt Snack');
      const fruitJuiceElement = screen.getByText('Fruit Juice');

      // Find their closest alert-item ancestor
      const yogurtAlert = yogurtElement.closest('.alert-item');
      const fruitJuiceAlert = fruitJuiceElement.closest('.alert-item');

      // Verify these elements exist
      expect(yogurtAlert).not.toBeNull();
      expect(fruitJuiceAlert).not.toBeNull();
      
      // Yogurt Snack - expires in 3 days - High severity
      expect(yogurtAlert.classList.contains('alert-danger')).toBeTruthy();
      
      // Fruit Juice - expires in 5 days - Medium severity
      expect(fruitJuiceAlert.classList.contains('alert-warning')).toBeTruthy();
    });
  });

  it('displays a message when there are no alerts', async () => {
    // Mock empty responses
    axios.get.mockImplementation((url) => {
      return Promise.resolve({ data: [] });
    });

    render(
      <AuthContext.Provider value={authContextValue}>
        <InventoryAlerts />
      </AuthContext.Provider>
    );
    
    await waitFor(() => {
      expect(screen.getByText(/No low stock items/i)).toBeInTheDocument();
      expect(screen.getByText(/No products expiring soon/i)).toBeInTheDocument();
    });
  });

  it('renders reorder buttons for warehouse managers and admins', async () => {
    render(
      <AuthContext.Provider value={authContextValue}>
        <InventoryAlerts />
      </AuthContext.Provider>
    );
    
    await waitFor(() => {
      const reorderButtons = screen.getAllByText(/Reorder/i);
      expect(reorderButtons.length).toBeGreaterThan(0);
    });
  });

  it('does not render reorder buttons for sales reps', async () => {
    const salesRepContextValue = {
      user: { 
        _id: '456', 
        name: 'Sales Rep', 
        role: 'sales_rep' 
      },
      isAuthenticated: true
    };

    render(
      <AuthContext.Provider value={salesRepContextValue}>
        <InventoryAlerts />
      </AuthContext.Provider>
    );
    
    await waitFor(() => {
      expect(screen.queryByText(/Reorder/i)).not.toBeInTheDocument();
    });
  });
}); 