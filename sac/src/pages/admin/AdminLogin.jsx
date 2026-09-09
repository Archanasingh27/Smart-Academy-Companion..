import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Box, Card, CardContent, TextField, Button, Typography, Alert, InputAdornment, IconButton, Chip, Stack,
} from '@mui/material';
import { Visibility, VisibilityOff, AdminPanelSettings, FlashOn, ArrowBack } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';

export default function AdminLogin() {
  const [email, setEmail] = useState('admin.cs@university.edu');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.success) {
      if (result.role === 'admin') {
        navigate('/admin');
      } else {
        setError('Access denied. This portal is restricted to Department Administrators.');
      }
    } else {
      setError(result.message);
    }
  };

  const quickLogin = async (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
    setLoading(true);
    const result = await login(demoEmail, demoPassword);
    setLoading(false);
    if (result.success) {
      if (result.role === 'admin') {
        navigate('/admin');
      } else {
        setError('Access denied. This portal is restricted to Department Administrators.');
      }
    } else {
      setError(result.message);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #312e81 100%)',
        p: 2,
      }}
    >
      <Card
        sx={{
          width: '100%',
          maxWidth: 480,
          borderRadius: 4,
          boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        <CardContent sx={{ p: { xs: 3, sm: 4.5 } }}>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: 3,
                bgcolor: '#4f46e5',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 20px rgba(79, 70, 229, 0.4)',
                mb: 1.5,
              }}
            >
              <AdminPanelSettings sx={{ fontSize: 32, color: 'white' }} />
            </Box>
            <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: '-0.5px' }}>
              Department Admin Portal
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Smart Academic Companion Management System
            </Typography>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>{error}</Alert>}

          {/* Quick Demo Login Bar */}
          <Box sx={{ mb: 3, p: 2, bgcolor: '#f8fafc', borderRadius: 2.5, border: '1px dashed #cbd5e1' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1.5 }}>
              <FlashOn sx={{ fontSize: 18, color: '#f59e0b' }} />
              <Typography variant="caption" sx={{ fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Quick Demo 1-Click Admin Login
              </Typography>
            </Box>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip
                label="CSE Admin (Prof. Ramesh)"
                size="small"
                onClick={() => quickLogin('admin.cs@university.edu', 'admin123')}
                sx={{ bgcolor: '#e0e7ff', color: '#3730a3', fontWeight: 600, cursor: 'pointer', '&:hover': { bgcolor: '#c7d2fe' } }}
              />
              <Chip
                label="ECE Admin (Dr. Sunita)"
                size="small"
                onClick={() => quickLogin('admin.ec@university.edu', 'admin123')}
                sx={{ bgcolor: '#ede9fe', color: '#5b21b6', fontWeight: 600, cursor: 'pointer', '&:hover': { bgcolor: '#ddd6fe' } }}
              />
            </Stack>
          </Box>

          <form onSubmit={handleLogin}>
            <TextField
              fullWidth
              label="Admin Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              sx={{ mb: 2 }}
              required
            />
            <TextField
              fullWidth
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              sx={{ mb: 3 }}
              required
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={loading}
              sx={{
                mb: 2.5,
                py: 1.5,
                borderRadius: 2.5,
                fontWeight: 700,
                bgcolor: '#4f46e5',
                '&:hover': { bgcolor: '#4338ca' },
                boxShadow: '0 4px 14px rgba(79, 70, 229, 0.4)',
              }}
            >
              {loading ? 'Authenticating...' : 'Sign In to Admin Portal'}
            </Button>
          </form>

          {/* Back to Student/Faculty Login */}
          <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid #f1f5f9', textAlign: 'center' }}>
            <Button
              component={Link}
              to="/login"
              startIcon={<ArrowBack sx={{ fontSize: 16 }} />}
              sx={{
                textTransform: 'none',
                color: '#64748b',
                fontSize: '13px',
                fontWeight: 600,
                '&:hover': { color: '#334155' },
              }}
            >
              Back to Student / Faculty Login
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
