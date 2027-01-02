import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import RouteErrorBoundary from '../server-error/RouteErrorBoundary';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const Broken = () => {
  throw new Error('render failed');
};

it('leaves the error screen when the visitor follows a link', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  render(
    <MemoryRouter initialEntries={['/broken']}>
      <RouteErrorBoundary>
        <Routes>
          <Route path="/broken" element={<Broken />} />
          <Route path="/" element={<p>Home</p>} />
        </Routes>
      </RouteErrorBoundary>
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByRole('link', { name: 'contact technical support' }));
  expect(screen.getByText('Home')).toBeInTheDocument();
});
