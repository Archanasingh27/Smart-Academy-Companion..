import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  Box, Card, CardContent, TextField, Button, Typography, Tab, Tabs, Alert, InputAdornment, IconButton, Chip, Stack,
} from '@mui/material';
import { Visibility, VisibilityOff, SmartToy, Security, School, Person, FlashOn } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState(0); // 0: Student, 1: Faculty, 2: Admin
  const [email, setEmail] = useState('rahul.sharma@university.edu');
  const [password, setPassword] = useState('student123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (searchParams.get('expired') === '1') {
      setInfoMessage('Aapka session expire ho gaya hai ya unauthorized hai. Kripya login karein.');
    }
  }, [searchParams]);

  const handleTabChange = (_, newValue) => {
    setTab(newValue);
    setError('');
    if (newValue === 0) {
      setEmail('rahul.sharma@university.edu');
      setPassword('student123');
    } else if (newValue === 1) {
      setEmail('priya.mehta@university.edu');
      setPassword('faculty123');
    } else {
      setEmail('admin.cs@university.edu');
      setPassword('admin123');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.success) {
      if (result.role === 'admin') navigate('/admin');
      else if (result.role === 'faculty') navigate('/faculty');
      else navigate('/student');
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
      if (result.role === 'admin') navigate('/admin');
      else if (result.role === 'faculty') navigate('/faculty');
      else navigate('/student');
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
                bgcolor: 'primary.main',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 20px rgba(99, 102, 241, 0.4)',
                mb: 1.5,
              }}
            >
              <SmartToy sx={{ fontSize: 32, color: 'white' }} />
            </Box>
            <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: '-0.5px' }}>
              Smart Academic Companion
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Centralized AI-Powered Academic Planning Portal
            </Typography>
          </Box>

          <Tabs
            value={tab}
            onChange={handleTabChange}
            variant="fullWidth"
            sx={{
              mb: 3,
              bgcolor: '#f1f5f9',
              borderRadius: 2.5,
              p: 0.5,
              '& .MuiTabs-indicator': { display: 'none' },
              '& .MuiTab-root': {
                borderRadius: 2,
                fontWeight: 600,
                fontSize: '13px',
                textTransform: 'none',
                minHeight: 38,
                '&.Mui-selected': {
                  bgcolor: 'white',
                  color: 'primary.main',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                },
              },
            }}
          >
            <Tab icon={<Person sx={{ fontSize: 18 }} />} iconPosition="start" label="Student" />
            <Tab icon={<School sx={{ fontSize: 18 }} />} iconPosition="start" label="Faculty" />
            <Tab icon={<Security sx={{ fontSize: 18 }} />} iconPosition="start" label="Admin" />
          </Tabs>

          {infoMessage && (
            <Alert severity="warning" sx={{ mb: 2.5, borderRadius: 2 }} onClose={() => setInfoMessage('')}>
              {infoMessage}
            </Alert>
          )}

          {error && <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>{error}</Alert>}

          {/* Quick Demo Login Bar */}
          <Box sx={{ mb: 3, p: 2, bgcolor: '#f8fafc', borderRadius: 2.5, border: '1px dashed #cbd5e1' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1.5 }}>
              <FlashOn sx={{ fontSize: 18, color: '#f59e0b' }} />
              <Typography variant="caption" sx={{ fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Quick Demo 1-Click Login
              </Typography>
            </Box>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip
                label="Student (Rahul)"
                size="small"
                onClick={() => quickLogin('rahul.sharma@university.edu', 'student123')}
                sx={{ bgcolor: '#dcfce7', color: '#15803d', fontWeight: 600, cursor: 'pointer', '&:hover': { bgcolor: '#bbf7d0' } }}
              />
              <Chip
                label="Faculty (Dr. Priya)"
                size="small"
                onClick={() => quickLogin('priya.mehta@university.edu', 'faculty123')}
                sx={{ bgcolor: '#e0f2fe', color: '#0369a1', fontWeight: 600, cursor: 'pointer', '&:hover': { bgcolor: '#bae6fd' } }}
              />
              <Chip
                label="CS Admin"
                size="small"
                onClick={() => quickLogin('admin.cs@university.edu', 'admin123')}
                sx={{ bgcolor: '#f3e8ff', color: '#7e22ce', fontWeight: 600, cursor: 'pointer', '&:hover': { bgcolor: '#e9d5ff' } }}
              />
            </Stack>
          </Box>

          <form onSubmit={handleLogin}>
            <TextField
              fullWidth
              label="Email Address"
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
                boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)',
              }}
            >
              {loading ? 'Authenticating...' : `Sign In as ${tab === 0 ? 'Student' : tab === 1 ? 'Faculty' : 'Admin'}`}
            </Button>
          </form>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography
              variant="body2"
              component={Link}
              to="/forgot-password"
              sx={{ color: 'primary.main', textDecoration: 'none', fontWeight: 500 }}
            >
              Forgot Password?
            </Typography>
            <Typography
              variant="body2"
              component={Link}
              to="/register"
              sx={{ color: 'primary.main', textDecoration: 'none', fontWeight: 600 }}
            >
              Create Account &rarr;
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
