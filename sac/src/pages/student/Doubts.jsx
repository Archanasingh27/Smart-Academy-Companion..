import { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, TextField, Button, MenuItem, Chip,
  Avatar, Divider, CircularProgress, Alert, Stack,
} from '@mui/material';
import { Send, Refresh, QuestionAnswer } from '@mui/icons-material';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function Doubts() {
  const [doubts, setDoubts] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [question, setQuestion] = useState('');
  const [subject, setSubject] = useState('');
  const [alert, setAlert] = useState(null);
  const { user } = useAuth();

  const fetchDoubtsAndSubjects = async () => {
    setLoading(true);
    try {
      const [doubtRes, deptRes] = await Promise.all([
        api.get('/doubts'),
        api.get('/departments'),
      ]);

      setDoubts(doubtRes.data?.data || []);

      const myDept = deptRes.data?.data?.departments?.find(
        (d) => d.name.toLowerCase() === (user?.department || '').toLowerCase()
      );
      const subList = myDept?.subjects?.map((s) => s.name) || [
        'Operating Systems', 'DBMS', 'Computer Networks', 'Software Engineering',
      ];
      setSubjects(subList);
      if (subList.length > 0 && !subject) setSubject(subList[0]);
    } catch (err) {
      console.error('Failed to fetch doubts', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoubtsAndSubjects();
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!question.trim() || !subject) return;
    setPosting(true);
    try {
      const res = await api.post('/doubts', {
        subject,
        question,
        department: user?.department,
        semester: user?.semester || 5,
        section: user?.section || 'A',
      });

      if (res.data?.success) {
        setAlert({ type: 'success', message: 'Doubt posted! Faculty in charge has been notified.' });
        setQuestion('');
        fetchDoubtsAndSubjects();
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Failed to post doubt' });
    } finally {
      setPosting(false);
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: '-0.5px' }}>
            Academic Doubts & Q&A
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Post questions directly to your department subject faculty.
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<Refresh />} onClick={fetchDoubtsAndSubjects} sx={{ borderRadius: 2 }}>
          Refresh
        </Button>
      </Box>

      {alert && (
        <Alert severity={alert.type} onClose={() => setAlert(null)} sx={{ mb: 3, borderRadius: 2 }}>
          {alert.message}
        </Alert>
      )}

      {/* Post Doubt Box */}
      <Card sx={{ mb: 3.5, borderRadius: 3, border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
            Ask a New Doubt / Question
          </Typography>
          <form onSubmit={handleSubmit}>
            <TextField
              select
              fullWidth
              label="Subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              sx={{ mb: 2 }}
              required
            >
              {subjects.map((s) => (
                <MenuItem key={s} value={s}>
                  {s}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              fullWidth
              multiline
              rows={3}
              label="What is your doubt or conceptual question?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              sx={{ mb: 2.5 }}
              placeholder="Describe what part of the topic or problem you need help with..."
              required
            />
            <Button
              type="submit"
              variant="contained"
              disabled={posting}
              endIcon={<Send />}
              sx={{ borderRadius: 2, px: 3, fontWeight: 700 }}
            >
              {posting ? 'Posting...' : 'Post Doubt to Faculty'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Doubts History */}
      <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
        My Questions & Faculty Answers ({doubts.length})
      </Typography>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}><CircularProgress /></Box>
      ) : doubts.length === 0 ? (
        <Card sx={{ p: 4, textAlign: 'center', borderRadius: 3, border: '1px solid #e2e8f0' }}>
          <Typography variant="body2" color="text.secondary">
            You haven't posted any doubts yet. Use the box above to ask a question!
          </Typography>
        </Card>
      ) : (
        doubts.map((d) => (
          <Card key={d._id} sx={{ mb: 2.5, borderRadius: 3, border: '1px solid #e2e8f0' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
                <Chip label={d.subject} size="small" color="primary" sx={{ fontWeight: 600 }} />
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(d.date || d.createdAt).toLocaleDateString()}
                  </Typography>
                  <Chip
                    label={d.status.toUpperCase()}
                    size="small"
                    color={d.status === 'answered' ? 'success' : 'warning'}
                    sx={{ fontWeight: 700 }}
                  />
                </Box>
              </Box>

              <Typography variant="body1" sx={{ fontWeight: 500, color: '#1e293b', mb: 1 }}>
                {d.question}
              </Typography>

              {d.reply && (
                <>
                  <Divider sx={{ my: 1.5 }} />
                  <Box sx={{ display: 'flex', gap: 1.5, bgcolor: '#ecfdf5', p: 2, borderRadius: 2, borderLeft: '4px solid #10b981' }}>
                    <Avatar sx={{ width: 34, height: 34, bgcolor: '#10b981', fontSize: 13, fontWeight: 700 }}>
                      {(d.facultyName || 'F')[0]}
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle2" fontWeight={700} color="#047857">
                        {d.facultyName || 'Faculty In-Charge'}
                      </Typography>
                      <Typography variant="body2" color="#064e3b" sx={{ mt: 0.5 }}>
                        {d.reply}
                      </Typography>
                    </Box>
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
