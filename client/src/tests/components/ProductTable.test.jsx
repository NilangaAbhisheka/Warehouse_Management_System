import React from 'react';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { vi } from 'vitest';
import ProductTable from '../../components/inventory/ProductTable';

// Mock date-fns to avoid issues with date formatting
vi.mock('date-fns', () => ({
  format: () => '01/01/2023'
}));

describe('ProductTable Component', () => {
  // Sample products data
  const mockProducts = [
    {
      _id: '1',
      productId: 'SNK001',
      name: 'Potato Chips',
      category: 'Chips',
      price: 2.99,
      quantity: 100,
      unit: 'pcs',
      batchNumber: 'B001',
      reorderLevel: 20,
      expirationDate: '2023-12-31'
    },
    {
      _id: '2',
      productId: 'SNK002',
      name: 'Chocolate Bar',
      category: 'Chocolate',
      price: 1.99,
      quantity: 5, // Low quantity to test styling
      unit: 'pcs',
      batchNumber: 'B002',
      reorderLevel: 10,
      expirationDate: null // No expiration date
    }
  ];

  it('renders the empty state message when no products are provided', () => {
    render(<ProductTable products={[]} />);
    
    expect(screen.getByText('No products found. Add some products to your inventory.')).toBeInTheDocument();
  });

  it('renders a table with products when products are provided', () => {
    render(<ProductTable products={mockProducts} />);
    
    // Check for table headers
    expect(screen.getByText('Product ID')).toBeInTheDocument();
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Category')).toBeInTheDocument();
    expect(screen.getByText('Price')).toBeInTheDocument();
    
    // Check for product data
    expect(screen.getByText('Potato Chips')).toBeInTheDocument();
    expect(screen.getByText('Chocolate Bar')).toBeInTheDocument();
    expect(screen.getByText('$2.99')).toBeInTheDocument();
    expect(screen.getByText('$1.99')).toBeInTheDocument();
  });

  it('does not render action buttons when handlers are not provided', () => {
    render(<ProductTable products={mockProducts} />);
    
    expect(screen.queryByText('Edit')).not.toBeInTheDocument();
    expect(screen.queryByText('Delete')).not.toBeInTheDocument();
  });

  it('renders edit and delete buttons when handlers are provided', () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    
    render(
      <ProductTable 
        products={mockProducts} 
        onEdit={onEdit} 
        onDelete={onDelete} 
      />
    );
    
    expect(screen.getAllByText('Edit').length).toBe(2);
    expect(screen.getAllByText('Delete').length).toBe(2);
  });

  it('calls onEdit handler with the correct product when Edit button is clicked', () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    
    render(
      <ProductTable 
        products={mockProducts} 
        onEdit={onEdit} 
        onDelete={onDelete} 
      />
    );
    
    // Click the first Edit button
    const editButtons = screen.getAllByText('Edit');
    fireEvent.click(editButtons[0]);
    
    // Verify onEdit was called with the first product
    expect(onEdit).toHaveBeenCalledWith(mockProducts[0]);
  });

  it('calls onDelete handler with the correct product ID when Delete button is clicked', () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    
    render(
      <ProductTable 
        products={mockProducts} 
        onEdit={onEdit} 
        onDelete={onDelete} 
      />
    );
    
    // Click the second Delete button
    const deleteButtons = screen.getAllByText('Delete');
    fireEvent.click(deleteButtons[1]);
    
    // Verify onDelete was called with the second product's ID
    expect(onDelete).toHaveBeenCalledWith(mockProducts[1]._id);
  });

  it('applies warning styling to products with low quantity', () => {
    render(<ProductTable products={mockProducts} />);
    
    // The second product has quantity 5, which is below its reorderLevel of 10
    // We need to check that it has the warning styling
    const rows = screen.getAllByRole('row');
    const lowQuantityCell = rows[2].querySelector('.text-danger');
    
    expect(lowQuantityCell).not.toBeNull();
    expect(lowQuantityCell.textContent).toBe('5');
  });
}); 