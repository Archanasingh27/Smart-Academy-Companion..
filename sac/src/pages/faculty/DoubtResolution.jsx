import { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Chip, Avatar, TextField, Button,
  Divider, Tabs, Tab, CircularProgress, Alert,
} from '@mui/material';
import { Send, Refresh, QuestionAnswer } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function DoubtResolution() {
  const { user } = useAuth();
  const [doubts, setDoubts] = useState([]);
  const [tab, setTab] = useState(0);
  const [replies, setReplies] = useState({});
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  const fetchDoubts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/doubts');
      setDoubts(res.data?.data || []);
    } catch (err) {
      console.error('Error fetching doubts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoubts();
  }, [user]);

  const handleReply = async (id) => {
    const text = replies[id];
    if (!text || !text.trim()) return;

    try {
      await api.put(`/doubts/${id}/reply`, { reply: text.trim() });
      setAlert({ type: 'success', message: 'Reply posted! Student notified.' });
      setReplies((prev) => ({ ...prev, [id]: '' }));
      fetchDoubts();
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Failed to post reply' });
    }
  };

  const filtered =
    tab === 0
      ? doubts
      : doubts.filter((d) => d.status === (tab === 1 ? 'pending' : 'answered'));

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: '-0.5px' }}>
            Academic Doubt Resolution
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Address student queries for your approved subjects and assigned sections.
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<Refresh />} onClick={fetchDoubts} sx={{ borderRadius: 2 }}>
          Refresh
        </Button>
      </Box>

      {alert && (
        <Alert severity={alert.type} onClose={() => setAlert(null)} sx={{ mb: 3, borderRadius: 2 }}>
          {alert.message}
        </Alert>
      )}

      <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0', mb: 3 }}>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          sx={{ borderBottom: '1px solid #e2e8f0', px: 2, '& .MuiTab-root': { fontWeight: 700, textTransform: 'none' } }}
        >
          <Tab label={`All Doubts (${doubts.length})`} />
          <Tab label={`Pending (${doubts.filter((d) => d.status === 'pending').length})`} />
          <Tab label={`Answered (${doubts.filter((d) => d.status === 'answered').length})`} />
        </Tabs>
      </Card>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}><CircularProgress /></Box>
      ) : filtered.length === 0 ? (
        <Card sx={{ p: 4, textAlign: 'center', borderRadius: 3, border: '1px solid #e2e8f0' }}>
          <Typography variant="body2" color="text.secondary">No doubts found in this category.</Typography>
        </Card>
      ) : (
        filtered.map((d) => (
          <Card key={d._id} sx={{ mb: 2.5, borderRadius: 3, border: '1px solid #e2e8f0' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar sx={{ width: 36, height: 36, bgcolor: '#0284c7', fontSize: 13, fontWeight: 700 }}>
                    {(d.studentName || 'S')[0]}
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700}>{d.studentName}</Typography>
                    <Typography variant="caption" color="text.secondary">{d.rollNo} • {d.department} (Sem {d.semester || 5} Sec {d.section || 'A'})</Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Chip label={d.subject} size="small" sx={{ fontWeight: 600, bgcolor: '#f1f5f9' }} />
                  <Chip
                    label={d.status.toUpperCase()}
                    size="small"
                    color={d.status === 'answered' ? 'success' : 'warning'}
                    sx={{ fontWeight: 700 }}
                  />
                </Box>
              </Box>

              <Typography variant="body1" sx={{ mb: 1, fontWeight: 500, color: '#1e293b' }}>
                {d.question}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Posted on {new Date(d.date || d.createdAt).toLocaleDateString()}
              </Typography>

              {d.reply && (
                <>
                  <Divider sx={{ my: 1.5 }} />
                  <Box sx={{ p: 2, borderRadius: 2, bgcolor: '#ecfdf5', borderLeft: '4px solid #10b981' }}>
                    <Typography variant="caption" fontWeight={700} color="#047857" sx={{ textTransform: 'uppercase', display: 'block', mb: 0.5 }}>
                      Faculty Resolution (by {d.facultyName || user?.name}):
                    </Typography>
                    <Typography variant="body2" color="#064e3b">{d.reply}</Typography>
                  </Box>
                </>
              )}

              {d.status === 'pending' && (
                <>
                  <Divider sx={{ my: 1.5 }} />
                  <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Type your explanation or guidance..."
                      value={replies[d._id] || ''}
                      onChange={(e) => setReplies((prev) => ({ ...prev, [d._id]: e.target.value }))}
                      multiline
                      rows={2}
                    />
                    <Button
                      variant="contained"
                      onClick={() => handleReply(d._id)}
                      sx={{ minWidth: 48, height: 42, borderRadius: 2 }}
                    >
                      <Send fontSize="small" />
                    </Button>
                  </Box>
                </>
              )}
            </CardContent>
          </Card>
        ))
      )}
    </Box>
  );
}
