import React,{useEffect, useState} from 'react'
import {BrowserRouter as Router, Route, Routes, Navigate} from 'react-router-dom'
import axios from 'axios'
import Navbar from './components/Navbar';
import Login from './components/Login';
import Register from './components/Register';
import Home from './components/Home';
import Profile from './components/Profile';

axios.defaults.baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
axios.defaults.withCredentials = true;

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401){
      localStorage.removeItem('auth')
    }
    return Promise.reject(error)
  }
);

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, [])

  const checkAuth = async () => {
    try{
      const response = await axios.get('/meetup/user/me');
      setIsAuthenticated(true);
      setUser(response.data.user)
    }catch(err){
      setIsAuthenticated(false);
      setUser(null);
    }
    finally{
      setLoading(false);
    }
  }

  const login = (userData) => {
    setIsAuthenticated(true);
    setUser(userData);
  };

  const logout = async() => {
    try{
      await axios.post('/meetup/user/logout');
    }catch(err){
      console.error('Logout Error', err)
    }
    setIsAuthenticated(false);
    setUser(null);
  }

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar isAuthenticated={isAuthenticated} logout={logout} user={user} />
        <Routes>
          <Route path='/login' element={
            !isAuthenticated ? <Login login={login}/> : <Navigate to='/' />
          } />
          <Route path='/register' element={
            !isAuthenticated ? <Register login={login}/> : <Navigate to='/' />
          } />
          <Route path='/' element={
            isAuthenticated ? <Home user={user}/> : <Navigate to='/login' />
          } />
          <Route path='/profile' element={
            isAuthenticated ? <Profile user={user} updatedUser={updateUser} isPublic={false}/> : <Navigate to='/login' />
          } />
          <Route path='/profile/:id' element={
            isAuthenticated ? <Profile  isPublic={true}/> : <Navigate to='/login' />
          } />
        </Routes>
      </div>
    </Router>
  )
}

export default App