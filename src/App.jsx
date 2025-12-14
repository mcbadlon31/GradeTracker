import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import ClassView from './pages/ClassView';
import StudentView from './pages/StudentView';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="class/:classId" element={<ClassView />} />
          <Route path="class/:classId/student/:studentId" element={<StudentView />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
