import { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Card, CardContent, List, ListItem, ListItemIcon, ListItemText,
  Chip, Divider, Button, CircularProgress, Tooltip,
} from '@mui/material';
import {
  Assignment, Event, Warning, CheckCircle, Info, DoneAll, Refresh, MarkEmailRead,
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

const DEFAULT_NOTIFICATIONS = [
  {
    _id: 'notif-1',
    type: 'assignment',
    title: 'Assignment Deadline Approaching',
    message: 'Data Structures & Algorithms - Assignment 2 is due tomorrow at 11:59 PM.',
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    _id: 'notif-2',
    type: 'event',
    title: 'New Campus Event: HackSAC 2026',
    message: 'Registration for Annual Department Hackathon is now open. Register before seats fill up!',
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
  {
    _id: 'notif-3',
    type: 'warning',
    title: 'Attendance Alert',
    message: 'Your attendance in Database Management Systems is at 74%. Maintain above 75% to appear in exams.',
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
  {
    _id: 'notif-4',
    type: 'success',
    title: 'Marks Uploaded',
    message: 'Internal Assessment 1 marks for Computer Networks have been published.',
    read: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
  },
];

export default function Notifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const notifyBadgeUpdate = () => {
    window.dispatchEvent(new CustomEvent('sac_notifications_updated'));
  };

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/notifications');
      if (res.data?.data && res.data.data.length > 0) {
        setNotifications(res.data.data);
      } else {
        // Fallback default notifications with local read status
        const localReadIds = JSON.parse(localStorage.getItem('sac_read_notif_ids') || '[]');
        const list = DEFAULT_NOTIFICATIONS.map((n) => ({
          ...n,
          read: n.read || localReadIds.includes(n._id),
        }));
        setNotifications(list);
      }
    } catch (err) {
      console.warn('Using local notifications fallback:', err.message);
      const localReadIds = JSON.parse(localStorage.getItem('sac_read_notif_ids') || '[]');
      const list = DEFAULT_NOTIFICATIONS.map((n) => ({
        ...n,
        read: n.read || localReadIds.includes(n._id),
      }));
      setNotifications(list);
    } finally {
      setLoading(false);
      notifyBadgeUpdate();
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications, user]);

  const markAllRead = async () => {
    // 1. Optimistic instant UI update
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

    // 2. Persist in local storage for fallback/demo mode
    const allIds = notifications.map((n) => n._id || n.id);
    localStorage.setItem('sac_read_notif_ids', JSON.stringify(allIds));
    notifyBadgeUpdate();

    // 3. Sync with backend API
    try {
      await api.put('/notifications/read-all');
    } catch (err) {
      try {
        await api.patch('/notifications/read-all');
      } catch (e) {
        console.warn('Backend markAllRead sync failed, local state updated successfully.');
      }
    }
  };

  const markSingleRead = async (id) => {
    // 1. Optimistic instant UI update
    setNotifications((prev) =>
      prev.map((n) => (n._id === id || n.id === id ? { ...n, read: true } : n))
    );

    // 2. Persist locally
    const localReadIds = JSON.parse(localStorage.getItem('sac_read_notif_ids') || '[]');
    if (!localReadIds.includes(id)) {
      localReadIds.push(id);
      localStorage.setItem('sac_read_notif_ids', JSON.stringify(localReadIds));
    }
    notifyBadgeUpdate();

    // 3. Sync with backend API
    try {
      await api.put(`/notifications/${id}/read`);
    } catch (err) {
      try {
        await api.patch(`/notifications/${id}/read`);
      } catch (e) {
        console.warn('Backend markSingleRead sync failed, local state updated successfully.');
      }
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
          {unreadCount > 0 ? (
            <Chip label={`${unreadCount} New`} size="small" color="error" sx={{ fontWeight: 700 }} />
          ) : (
            <Chip label="All Read" size="small" color="success" variant="outlined" sx={{ fontWeight: 600 }} />
          )}
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" startIcon={<Refresh />} onClick={fetchNotifications} sx={{ borderRadius: 2 }}>
            Refresh
          </Button>
          {unreadCount > 0 && (
            <Button
              variant="contained"
              startIcon={<DoneAll />}
              onClick={markAllRead}
              sx={{
                borderRadius: 2,
                fontWeight: 700,
                bgcolor: 'primary.main',
                '&:hover': { bgcolor: 'primary.dark' },
              }}
            >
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
                <Box key={notif._id || notif.id || i}>
                  <ListItem
                    onClick={() => !notif.read && markSingleRead(notif._id || notif.id)}
                    sx={{
                      py: 2,
                      px: 3,
                      bgcolor: notif.read ? 'transparent' : '#f0f9ff',
                      cursor: notif.read ? 'default' : 'pointer',
                      transition: 'background-color 0.2s',
                      '&:hover': { bgcolor: notif.read ? '#f8fafc' : '#e0f2fe' },
                    }}
                    secondaryAction={
                      !notif.read ? (
                        <Tooltip title="Mark as read">
                          <Button
                            size="small"
                            variant="text"
                            startIcon={<MarkEmailRead fontSize="small" />}
                            onClick={(e) => {
                              e.stopPropagation();
                              markSingleRead(notif._id || notif.id);
                            }}
                            sx={{ textTransform: 'none', fontSize: '12px', fontWeight: 600 }}
                          >
                            Mark Read
                          </Button>
                        </Tooltip>
                      ) : null
                    }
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
                            {notif.createdAt ? new Date(notif.createdAt).toLocaleDateString() : 'Today'} at{' '}
                            {notif.createdAt ? new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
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
