import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { vi } from 'vitest';
import ProductCatalogPage from '../../pages/dashboard/ProductCatalogPage';

// Mock the product context
vi.mock('../../context/product/ProductContext', () => ({
  useProduct: () => ({
    products: mockProducts,
    loading: false,
    error: null,
    pagination: { total: 3, page: 1, pages: 1 },
    getProducts: mockGetProducts
  })
}));

// Mock date-fns to avoid issues with date formatting
vi.mock('date-fns', () => ({
  format: () => '01/01/2023'
}));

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
    reorderLevel: 20
  },
  {
    _id: '2',
    productId: 'SNK002',
    name: 'Chocolate Bar',
    category: 'Chocolate',
    price: 1.99,
    quantity: 50,
    unit: 'pcs',
    batchNumber: 'B002',
    reorderLevel: 15
  },
  {
    _id: '3',
    productId: 'SNK003',
    name: 'BBQ Chips',
    category: 'Chips',
    price: 3.49,
    quantity: 75,
    unit: 'pcs',
    batchNumber: 'B003',
    reorderLevel: 20
  }
];

const mockGetProducts = vi.fn();

describe('ProductCatalogPage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the product catalog page correctly', () => {
    render(<ProductCatalogPage />);
    
    // Check for page title
    expect(screen.getByRole('heading', { name: 'Product Catalog' })).toBeInTheDocument();
    expect(screen.getByText('Browse available products')).toBeInTheDocument();
    
    // Check for search and filter elements
    expect(screen.getByPlaceholderText('Search products...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /reset filters/i })).toBeInTheDocument();
    
    // Check that products are displayed
    expect(screen.getByText('Potato Chips')).toBeInTheDocument();
    expect(screen.getByText('Chocolate Bar')).toBeInTheDocument();
    expect(screen.getByText('BBQ Chips')).toBeInTheDocument();
  });

  it('filters products based on search term', () => {
    render(<ProductCatalogPage />);
    
    // Enter search term
    const searchInput = screen.getByPlaceholderText('Search products...');
    fireEvent.change(searchInput, { target: { value: 'Chocolate' } });
    
    // Check that only matching products are displayed
    expect(screen.getByText('Chocolate Bar')).toBeInTheDocument();
    expect(screen.queryByText('Potato Chips')).not.toBeInTheDocument();
    expect(screen.queryByText('BBQ Chips')).not.toBeInTheDocument();
  });

  it('filters products based on category', () => {
    render(<ProductCatalogPage />);
    
    // Select category
    const categorySelect = screen.getByRole('combobox');
    fireEvent.change(categorySelect, { target: { value: 'Chips' } });
    
    // Check that only matching products are displayed
    expect(screen.getByText('Potato Chips')).toBeInTheDocument();
    expect(screen.getByText('BBQ Chips')).toBeInTheDocument();
    expect(screen.queryByText('Chocolate Bar')).not.toBeInTheDocument();
  });

  it('resets filters when the reset button is clicked', () => {
    render(<ProductCatalogPage />);
    
    // Apply filters
    const searchInput = screen.getByPlaceholderText('Search products...');
    fireEvent.change(searchInput, { target: { value: 'Chocolate' } });
    
    // Verify filter is applied
    expect(screen.queryByText('Potato Chips')).not.toBeInTheDocument();
    
    // Reset filters
    const resetButton = screen.getByRole('button', { name: /reset filters/i });
    fireEvent.click(resetButton);
    
    // Verify all products are displayed again
    expect(screen.getByText('Potato Chips')).toBeInTheDocument();
    expect(screen.getByText('Chocolate Bar')).toBeInTheDocument();
    expect(screen.getByText('BBQ Chips')).toBeInTheDocument();
  });

  it('displays product details correctly', () => {
    render(<ProductCatalogPage />);
    
    // Find the specific product card for Potato Chips
    const potatoChipsCard = screen.getByText('Potato Chips').closest('.card');
    
    // Check for specific product details within that card only
    expect(potatoChipsCard).toHaveTextContent('ID: SNK001');
    expect(potatoChipsCard).toHaveTextContent('$2.99');
    expect(potatoChipsCard).toHaveTextContent('100 pcs');
    expect(potatoChipsCard).toHaveTextContent('B001');
    
    // Using within to scope our queries to just the Potato Chips card
    const { getByText } = within(potatoChipsCard);
    expect(getByText('Batch #:')).toBeInTheDocument();
  });

  it('shows the "no products found" message when search yields no results', () => {
    render(<ProductCatalogPage />);
    
    // Enter search term that will not match any products
    const searchInput = screen.getByPlaceholderText('Search products...');
    fireEvent.change(searchInput, { target: { value: 'nonexistent' } });
    
    // Check for no products message
    expect(screen.getByText('No products found')).toBeInTheDocument();
    expect(screen.getByText('Try adjusting your search criteria')).toBeInTheDocument();
  });
}); 