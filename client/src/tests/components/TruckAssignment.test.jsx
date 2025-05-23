import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import TruckAssignment from '../../components/dashboard/TruckAssignment';
import { AuthContext } from '../../context/auth/AuthContext';
import axios from 'axios';

// Mock axios
vi.mock('axios');

describe('TruckAssignment Component', () => {
  const mockTrucks = [
    { _id: '1', name: 'Truck 1', licensePlate: 'ABC-123', capacity: 2000, status: 'available' },
    { _id: '2', name: 'Truck 2', licensePlate: 'XYZ-789', capacity: 3000, status: 'assigned' }
  ];

  const mockRoutes = [
    { _id: '101', name: 'Downtown Route' },
    { _id: '102', name: 'Suburban Route' }
  ];

  const mockSalesReps = [
    { _id: '201', name: 'John Doe', role: 'sales_rep' },
    { _id: '202', name: 'Jane Smith', role: 'sales_rep' }
  ];

  const authContextValue = {
    user: { 
      _id: '301', 
      name: 'Admin User', 
      role: 'admin' 
    },
    isAuthenticated: true
  };

  beforeEach(() => {
    vi.resetAllMocks();
    
    // Mock API responses
    axios.get.mockImplementation((url) => {
      if (url === '/api/trucks') {
        return Promise.resolve({ data: mockTrucks });
      } else if (url === '/api/routes') {
        return Promise.resolve({ data: mockRoutes });
      } else if (url === '/api/users/sales-reps') {
        return Promise.resolve({ data: mockSalesReps });
      }
      return Promise.reject(new Error('Not found'));
    });
  });

  it('renders the truck assignment component', async () => {
    render(
      <AuthContext.Provider value={authContextValue}>
        <TruckAssignment />
      </AuthContext.Provider>
    );
    
    expect(screen.getByText(/Truck Assignments/i)).toBeInTheDocument();
    
    await waitFor(() => {
      expect(axios.get).toHaveBeenCalledWith('/api/trucks');
      expect(axios.get).toHaveBeenCalledWith('/api/routes');
      expect(axios.get).toHaveBeenCalledWith('/api/users/sales-reps');
    });
  });

  it('displays all trucks', async () => {
    render(
      <AuthContext.Provider value={authContextValue}>
        <TruckAssignment />
      </AuthContext.Provider>
    );
    
    await waitFor(() => {
      expect(screen.getByText('Truck 1')).toBeInTheDocument();
      expect(screen.getByText('Truck 2')).toBeInTheDocument();
      expect(screen.getByText('ABC-123')).toBeInTheDocument();
      expect(screen.getByText('XYZ-789')).toBeInTheDocument();
    });
  });

  it('opens the assignment modal when assign button is clicked', async () => {
    render(
      <AuthContext.Provider value={authContextValue}>
        <TruckAssignment />
      </AuthContext.Provider>
    );
    
    // Wait for trucks to load
    await waitFor(() => {
      expect(screen.getByText('Truck 1')).toBeInTheDocument();
    });
    
    // Find the assign button for the first truck and click it
    const assignButton = screen.getByTestId('assign-button');
    fireEvent.click(assignButton);
    
    // Check if modal is opened
    await waitFor(() => {
      const modalTitle = screen.getByTestId('modal-title');
      expect(modalTitle).toBeInTheDocument();
      expect(modalTitle.textContent).toBe('Assign Truck');
    });
  });

  it('populates dropdowns with sales reps and routes', async () => {
    // Mock implementation to properly populate option elements
    axios.get.mockImplementation((url) => {
      if (url === '/api/trucks') {
        return Promise.resolve({ data: mockTrucks });
      } else if (url === '/api/routes') {
        return Promise.resolve({ data: mockRoutes });
      } else if (url === '/api/users/sales-reps') {
        return Promise.resolve({ data: mockSalesReps });
      }
      return Promise.reject(new Error('Not found'));
    });

    render(
      <AuthContext.Provider value={authContextValue}>
        <TruckAssignment />
      </AuthContext.Provider>
    );
    
    // Wait for data to load
    await waitFor(() => {
      expect(screen.getByText('Truck 1')).toBeInTheDocument();
    });
    
    // Open assignment modal
    const assignButton = screen.getByTestId('assign-button');
    fireEvent.click(assignButton);

    // Wait for the modal to fully appear
    await waitFor(() => {
      expect(screen.getByTestId('modal-title')).toBeInTheDocument();
    });

    // Check dropdown contents using the select element and its options
    const salesRepSelect = screen.getByTestId('sales-rep-select');
    const routeSelect = screen.getByTestId('route-select');
    
    expect(salesRepSelect).toBeInTheDocument();
    expect(routeSelect).toBeInTheDocument();
    
    // Get all option elements within the selects
    const salesRepOptions = Array.from(salesRepSelect.querySelectorAll('option'));
    const routeOptions = Array.from(routeSelect.querySelectorAll('option'));
    
    // Verify options contain the expected names
    expect(salesRepOptions.some(option => option.textContent.includes('John Doe'))).toBeTruthy();
    expect(salesRepOptions.some(option => option.textContent.includes('Jane Smith'))).toBeTruthy();
    expect(routeOptions.some(option => option.textContent.includes('Downtown Route'))).toBeTruthy();
    expect(routeOptions.some(option => option.textContent.includes('Suburban Route'))).toBeTruthy();
  });

  it('submits assignment successfully', async () => {
    // Mock the post request
    axios.post.mockResolvedValue({ 
      data: { 
        message: 'Truck assigned successfully',
        assignment: {
          _id: '401',
          truckId: '1',
          salesRepId: '201',
          routeId: '101',
          date: new Date().toISOString(),
          status: 'pending'
        }
      }
    });

    render(
      <AuthContext.Provider value={authContextValue}>
        <TruckAssignment />
      </AuthContext.Provider>
    );
    
    // Wait for data to load
    await waitFor(() => {
      expect(screen.getByText('Truck 1')).toBeInTheDocument();
    });
    
    // Open assignment modal
    const assignButton = screen.getByTestId('assign-button');
    fireEvent.click(assignButton);
    
    // Wait for the modal to fully appear
    await waitFor(() => {
      expect(screen.getByTestId('modal-title')).toBeInTheDocument();
    });
    
    // Select sales rep and route using the select elements
    const salesRepSelect = screen.getByTestId('sales-rep-select');
    const routeSelect = screen.getByTestId('route-select');
    
    fireEvent.change(salesRepSelect, { target: { value: '201' } });
    fireEvent.change(routeSelect, { target: { value: '101' } });
    
    // Submit the form
    const submitButton = screen.getByText(/Save Assignment/i);
    fireEvent.click(submitButton);
    
    // Verify API call
    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith('/api/truck-loads', {
        truckId: '1',
        salesRepId: '201',
        routeId: '101',
        date: expect.any(String)
      });
    });
    
    // Check success message
    await waitFor(() => {
      expect(screen.getByText(/Truck assigned successfully/i)).toBeInTheDocument();
    });
  });

  it('handles assignment errors', async () => {
    // Mock an error response
    axios.post.mockRejectedValue({ 
      response: { 
        data: { 
          message: 'This truck is already assigned for today'
        }
      }
    });

    render(
      <AuthContext.Provider value={authContextValue}>
        <TruckAssignment />
      </AuthContext.Provider>
    );
    
    // Wait for data to load
    await waitFor(() => {
      expect(screen.getByText('Truck 1')).toBeInTheDocument();
    });
    
    // Open assignment modal
    const assignButton = screen.getByTestId('assign-button');
    fireEvent.click(assignButton);
    
    // Wait for the modal to fully appear
    await waitFor(() => {
      expect(screen.getByTestId('modal-title')).toBeInTheDocument();
    });
    
    // Select sales rep and route using the select elements
    const salesRepSelect = screen.getByTestId('sales-rep-select');
    const routeSelect = screen.getByTestId('route-select');
    
    fireEvent.change(salesRepSelect, { target: { value: '201' } });
    fireEvent.change(routeSelect, { target: { value: '101' } });
    
    // Submit the form
    const submitButton = screen.getByText(/Save Assignment/i);
    fireEvent.click(submitButton);
    
    // Check error message
    await waitFor(() => {
      expect(screen.getByText(/This truck is already assigned for today/i)).toBeInTheDocument();
    });
  });
}); 