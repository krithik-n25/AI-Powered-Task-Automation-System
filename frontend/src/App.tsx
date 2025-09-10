import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { fetchUserProfile, selectIsAuthenticated } from './redux/authSlice';
import { useAppDispatch, useAppSelector } from './redux/hooks';
import IdeaProcessor from './components/IdeaProcessor';
import Login from './components/Login';
import Register from './components/Register';
import Header from './components/Header';

const App: React.FC = () => {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchUserProfile());
    }
  }, [dispatch, isAuthenticated]);

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Header />
        <Routes>
          <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <Login />} />
          <Route path="/register" element={isAuthenticated ? <Navigate to="/" /> : <Register />} />
          <Route path="/" element={isAuthenticated ? <IdeaProcessor /> : <Navigate to="/login" />} />
        </Routes>
      </div>
    </Router>
  );
};

export default App;