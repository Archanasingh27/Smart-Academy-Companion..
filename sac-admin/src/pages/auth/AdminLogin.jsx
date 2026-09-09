import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Box, Card, CardContent, TextField, Button, Typography, Alert,
  InputAdornment, IconButton, Chip, Stack,
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import Security from '@mui/icons-material/Security';
import FlashOn from '@mui/icons-material/FlashOn';
import { useAuth } from '../../context/AuthContext';

export default function AdminLogin() {
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('admin.cs@university.edu');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (searchParams.get('expired') === '1') {
      setInfoMessage('Your admin session has expired or is unauthorized. Please sign in again.');
    }
  }, [searchParams]);

  useEffect(() => {
    if (user) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    if (res.success) {
      navigate('/', { replace: true });
    } else {
      setError(res.message);
    }
  };

  const quickLogin = async (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
    setLoading(true);
    const res = await login(demoEmail, demoPassword);
    setLoading(false);
    if (res.success) {
      navigate('/', { replace: true });
    } else {
      setError(res.message);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(ellipse at 50% 20%, #1e1b4b 0%, #090d16 100%)',
        p: 2,
      }}
    >
      <Card
        sx={{
          width: '100%',
          maxWidth: 480,
          borderRadius: 4,
          boxShadow: '0 25px 60px rgba(0,0,0,0.5)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          background: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(20px)',
        }}
      >
        <CardContent sx={{ p: { xs: 3, sm: 4.5 } }}>
          <Box sx={{ textAlign: 'center', mb: 3.5 }}>
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: 3.5,
                bgcolor: 'rgba(99, 102, 241, 0.15)',
                color: '#818cf8',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 24px rgba(99, 102, 241, 0.3)',
                border: '1px solid rgba(99, 102, 241, 0.3)',
                mb: 2,
              }}
            >
              <Security sx={{ fontSize: 34 }} />
            </Box>
            <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: '-0.5px', color: '#f8fafc' }}>
              SAC Admin Console
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Academic Companion Departmental Management Portal
            </Typography>
          </Box>

          {infoMessage && (
            <Alert severity="warning" sx={{ mb: 2.5, borderRadius: 2 }} onClose={() => setInfoMessage('')}>
              {infoMessage}
            </Alert>
          )}

          {error && <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>{error}</Alert>}

          {/* Quick Demo Login Bar */}
          <Box sx={{ mb: 3, p: 2, bgcolor: 'rgba(255, 255, 255, 0.03)', borderRadius: 2.5, border: '1px dashed rgba(255, 255, 255, 0.15)' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1.5 }}>
              <FlashOn sx={{ fontSize: 18, color: '#f59e0b' }} />
              <Typography variant="caption" sx={{ fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Quick 1-Click Demo Login
              </Typography>
            </Box>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip
                label="CSE Admin (Prof. Ramesh)"
                size="small"
                onClick={() => quickLogin('admin.cs@university.edu', 'admin123')}
                sx={{ bgcolor: 'rgba(99, 102, 241, 0.2)', color: '#a5b4fc', fontWeight: 600, cursor: 'pointer', '&:hover': { bgcolor: 'rgba(99, 102, 241, 0.35)' } }}
              />
              <Chip
                label="ECE Admin (Dr. Sunita)"
                size="small"
                onClick={() => quickLogin('admin.ec@university.edu', 'admin123')}
                sx={{ bgcolor: 'rgba(139, 92, 246, 0.2)', color: '#c4b5fd', fontWeight: 600, cursor: 'pointer', '&:hover': { bgcolor: 'rgba(139, 92, 246, 0.35)' } }}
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
                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" sx={{ color: 'text.secondary' }}>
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
                py: 1.5,
                borderRadius: 2.5,
                fontWeight: 700,
                fontSize: '15px',
                textTransform: 'none',
              }}
            >
              {loading ? 'Authenticating Clearance...' : 'Sign In to Executive Console'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
}
