import '@testing-library/jest-dom';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { act } from 'react';

// Export act for tests to use
export { act };

// Automatically cleanup after each test
afterEach(() => {
  cleanup();
});

// Mock for window.matchMedia used by some components
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock for localStorage
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => {
      store[key] = value.toString();
    },
    removeItem: (key) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    }
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

// Mock for leaflet
vi.mock('leaflet', () => {
  return {
    Icon: {
      Default: {
        prototype: {
          _getIconUrl: vi.fn(),
          options: {
            iconUrl: 'icon-url',
            iconRetinaUrl: 'icon-retina-url',
            shadowUrl: 'shadow-url',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            tooltipAnchor: [16, -28],
            shadowSize: [41, 41]
          }
        }
      }
    },
    icon: vi.fn().mockReturnValue({
      options: {}
    }),
    Marker: {
      prototype: {
        options: {
          icon: {}
        }
      }
    },
    map: vi.fn(() => ({
      setView: vi.fn(),
      remove: vi.fn(),
      addLayer: vi.fn(),
      hasLayer: vi.fn(),
      getRenderer: vi.fn(),
      _removePath: vi.fn()
    })),
    // Mock default export for module
    default: {
      icon: vi.fn().mockReturnValue({
        options: {}
      }),
      map: vi.fn()
    }
  };
});

// Mock react-leaflet
vi.mock('react-leaflet', () => {
  const actual = vi.importActual('../tests/__mocks__/react-leaflet.jsx');
  return {
    ...actual
  };
}); 