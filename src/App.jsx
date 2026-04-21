import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import MyProjects from './pages/MyProjects';
import Workspace from './pages/Workspace';

import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout';
import RequireAuth from './components/RequireAuth';

function App() {
  return (
    <Router>
      <Toaster position="top-center" toastOptions={{
        style: {
          background: '#334155',
          color: '#fff',
        },
      }} />
      <Layout>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes */}
          <Route path="/my-projects" element={
            <RequireAuth>
              <MyProjects />
            </RequireAuth>
          } />
          <Route path="/workspace/:id" element={
            <RequireAuth>
              <Workspace />
            </RequireAuth>
          } />
          <Route path="/" element={
            <RequireAuth>
              <Home />
            </RequireAuth>
          } />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
