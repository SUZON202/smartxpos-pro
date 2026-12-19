import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

export default function AppRouter({ children }) {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={children} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}