import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const LoginForm = () => {
  const [formData, setFormData] = useState({
    registrationNumber: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await login(formData.registrationNumber, formData.password);
      navigate('/profile');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="card p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-xl mb-4">
            <span className="text-white font-bold text-2xl">U</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">LPU Student Login</h1>
          <p className="text-slate-600">Access UniMark with your University ID</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="registrationNumber" className="block text-sm font-medium text-slate-700 mb-2">
              Registration Number
            </label>
            <input
              type="text"
              id="registrationNumber"
              name="registrationNumber"
              value={formData.registrationNumber}
              onChange={handleChange}
              className="input-field"
              placeholder="e.g., 12301001"
              required
              autoFocus
            />
            <p className="mt-1 text-xs text-slate-500">
              Enter your 8-digit LPU registration number
            </p>
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="input-field"
              placeholder="Enter your password"
              required
            />
            <p className="mt-1 text-xs text-slate-500">
              Default format: <span className="font-mono font-semibold">Lpu@&lt;RegNo&gt;</span>
            </p>
          </div>

          <div className="flex items-center text-sm">
            <label className="flex items-center">
              <input type="checkbox" className="w-4 h-4 text-primary border-slate-300 rounded focus:ring-primary" />
              <span className="ml-2 text-slate-600">Remember me</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <span className="font-semibold">Demo Credentials:</span>
            <br />
            Reg No: <span className="font-mono">12301001</span>
            <br />
            Password: <span className="font-mono">Lpu@12301001</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
