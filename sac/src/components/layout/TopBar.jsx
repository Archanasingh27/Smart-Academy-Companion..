import {
  AppBar, Toolbar, IconButton, Typography, Badge, Avatar, Box, Menu, MenuItem, Chip,
} from '@mui/material';
import { Menu as MenuIcon, Notifications, Logout, School, Security, Person, Settings as SettingsIcon } from '@mui/icons-material';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const DRAWER_WIDTH = 260;

export default function TopBar({ onMenuToggle }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    const fetchNotifications = async () => {
      try {
        const res = await api.get('/notifications');
        if (res.data?.data) {
          const unread = res.data.data.filter((n) => !n.read).length;
          setUnreadCount(unread);
          return;
        }
      } catch (err) {
        // silent fail
      }
      // Fallback calculation
      const localReadIds = JSON.parse(localStorage.getItem('sac_read_notif_ids') || '[]');
      const defaultUnread = ['notif-1', 'notif-2', 'notif-3'].filter((id) => !localReadIds.includes(id)).length;
      setUnreadCount(defaultUnread);
    };

    fetchNotifications();
    window.addEventListener('sac_notifications_updated', fetchNotifications);
    const interval = setInterval(fetchNotifications, 20000);
    return () => {
      window.removeEventListener('sac_notifications_updated', fetchNotifications);
      clearInterval(interval);
    };
  }, [user]);

  const handleLogout = () => {
    setAnchorEl(null);
    logout();
    navigate('/login');
  };

  const getRoleBadge = () => {
    if (user?.role === 'admin') {
      return <Chip icon={<Security sx={{ fontSize: '14px !important' }} />} label="Department Admin" size="small" sx={{ bgcolor: 'secondary.light', color: 'secondary.dark', fontWeight: 600, mr: 1.5 }} />;
    }
    if (user?.role === 'faculty') {
      return <Chip icon={<School sx={{ fontSize: '14px !important' }} />} label="Faculty" size="small" sx={{ bgcolor: '#e0f2fe', color: '#0369a1', fontWeight: 600, mr: 1.5 }} />;
    }
    return <Chip icon={<Person sx={{ fontSize: '14px !important' }} />} label={`Student (Sec ${user?.section || 'A'})`} size="small" sx={{ bgcolor: '#ecfdf5', color: '#047857', fontWeight: 600, mr: 1.5 }} />;
  };

  return (
    <AppBar
      position="fixed"
      sx={{
        width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
        ml: { md: `${DRAWER_WIDTH}px` },
        bgcolor: 'white',
        color: 'text.primary',
        boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
        borderBottom: '1px solid #e2e8f0',
      }}
    >
      <Toolbar sx={{ minHeight: 64 }}>
        <IconButton edge="start" onClick={onMenuToggle} sx={{ mr: 2, display: { md: 'none' } }}>
          <MenuIcon />
        </IconButton>

        <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1, gap: 1 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1e293b', display: { xs: 'none', sm: 'block' } }}>
            {user?.role === 'admin' ? `${user?.department} - Admin Console` : user?.role === 'faculty' ? 'Faculty Portal' : 'Student Portal'}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', display: { xs: 'block', sm: 'none' }, fontWeight: 600 }}>
            {user?.department?.split(' ')[0]}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {getRoleBadge()}

          <IconButton onClick={() => navigate('/notifications')} sx={{ color: '#64748b' }}>
            <Badge badgeContent={unreadCount} color="error">
              <Notifications />
            </Badge>
          </IconButton>

          <Box
            sx={{ display: 'flex', alignItems: 'center', ml: 1.5, cursor: 'pointer', p: 0.5, borderRadius: 2, '&:hover': { bgcolor: '#f8fafc' } }}
            onClick={(e) => setAnchorEl(e.currentTarget)}
          >
            <Avatar sx={{ width: 36, height: 36, bgcolor: user?.role === 'admin' ? '#7c3aed' : user?.role === 'faculty' ? '#0284c7' : '#10b981', fontSize: 14, fontWeight: 700 }}>
              {user?.name?.split(' ').map((n) => n[0]).slice(0, 2).join('')}
            </Avatar>
            <Box sx={{ ml: 1, display: { xs: 'none', lg: 'block' }, textAlign: 'left' }}>
              <Typography variant="body2" fontWeight={600} sx={{ lineHeight: 1.2 }}>{user?.name}</Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                {user?.role === 'admin' ? 'Dept Admin' : user?.role === 'faculty' ? user?.designation || 'Faculty' : `Sem ${user?.semester || 5} | ${user?.rollNo || ''}`}
              </Typography>
            </Box>
          </Box>

          <Menu anchorEl={anchorEl} open={!!anchorEl} onClose={() => setAnchorEl(null)} PaperProps={{ sx: { width: 180, mt: 1 } }}>
            <MenuItem onClick={() => { setAnchorEl(null); navigate('/profile'); }}>
              <Person sx={{ mr: 1.5, fontSize: 18, color: '#64748b' }} /> Profile
            </MenuItem>
            <MenuItem onClick={() => { setAnchorEl(null); navigate('/settings'); }}>
              <SettingsIcon sx={{ mr: 1.5, fontSize: 18, color: '#64748b' }} /> Settings
            </MenuItem>
            <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
              <Logout sx={{ mr: 1.5, fontSize: 18 }} /> Logout
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
