import { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, List, ListItem, ListItemIcon, ListItemText,
  IconButton, Chip, Divider, Button, CircularProgress, Alert,
} from '@mui/material';
import {
  Assignment, Event, Warning, CheckCircle, Info, DoneAll, Refresh,
} from '@mui/icons-material';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const iconMap = {
  assignment: <Assignment sx={{ color: '#f59e0b' }} />,
  event: <Event sx={{ color: '#8b5cf6' }} />,
  warning: <Warning sx={{ color: '#ef4444' }} />,
  success: <CheckCircle sx={{ color: '#10b981' }} />,
  info: <Info sx={{ color: '#0284c7' }} />,
};

export default function Notifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data?.data || []);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [user]);

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      // silent
    }
  };

  const markSingleRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)));
    } catch (err) {
      // silent
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: '-0.5px' }}>
            Notifications Center
          </Typography>
          {unreadCount > 0 && (
            <Chip label={`${unreadCount} New`} size="small" color="error" sx={{ fontWeight: 700 }} />
          )}
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" startIcon={<Refresh />} onClick={fetchNotifications} sx={{ borderRadius: 2 }}>
            Refresh
          </Button>
          {unreadCount > 0 && (
            <Button variant="contained" startIcon={<DoneAll />} onClick={markAllRead} sx={{ borderRadius: 2, fontWeight: 700 }}>
              Mark All as Read
            </Button>
          )}
        </Box>
      </Box>

      <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
        <CardContent sx={{ p: 0 }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
          ) : notifications.length === 0 ? (
            <Box sx={{ p: 5, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">No notifications right now. You're all caught up!</Typography>
            </Box>
          ) : (
            <List sx={{ p: 0 }}>
              {notifications.map((notif, i) => (
                <Box key={notif._id}>
                  <ListItem
                    onClick={() => !notif.read && markSingleRead(notif._id)}
                    sx={{
                      py: 2,
                      px: 3,
                      bgcolor: notif.read ? 'transparent' : '#f0f9ff',
                      cursor: notif.read ? 'default' : 'pointer',
                      transition: 'background-color 0.2s',
                      '&:hover': { bgcolor: notif.read ? '#f8fafc' : '#e0f2fe' },
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 44 }}>
                      {iconMap[notif.type] || <Info color="primary" />}
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="subtitle2" fontWeight={notif.read ? 600 : 800}>
                            {notif.title}
                          </Typography>
                          {!notif.read && (
                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#0284c7' }} />
                          )}
                        </Box>
                      }
                      secondary={
                        <Box sx={{ mt: 0.5 }}>
                          <Typography variant="body2" color="text.secondary">
                            {notif.message}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                            {new Date(notif.createdAt).toLocaleDateString()} at {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </Typography>
                        </Box>
                      }
                    />
                  </ListItem>
                  {i < notifications.length - 1 && <Divider />}
                </Box>
              ))}
            </List>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
