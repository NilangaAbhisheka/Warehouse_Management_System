import React from 'react';

// Opt into future React Router features to eliminate warnings
export const router = {
  future: {
    v7_startTransition: true,
    v7_relativeSplatPath: true
  }
};

// Create a wrapper component to provide future flags
export function RouterProvider({ children }) {
  return (
    <>
      {children}
    </>
  );
} 