import { useState, useRef, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, TextField, IconButton, Avatar, Paper, Chip,
  CircularProgress,
} from '@mui/material';
import { Send, SmartToy, Person, AutoAwesome } from '@mui/icons-material';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const suggestions = [
  'What is my schedule for today?',
  'Check my attendance & risk status',
  'What are my latest internal marks and CGPA?',
  'Show pending assignments',
  'Upcoming campus events',
  'Give me a study plan for exams',
];

export default function AiAssistant() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: `Hello ${user?.name ? user.name.split(' ')[0] : 'there'}! 👋 I am your Smart Academic Companion (SAC AI).\n\nAsk me about your timetable, attendance percentage & risk alerts, internal marks breakdown, pending assignments, or study recommendations!`,
    },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const handleSend = async (text) => {
    const msg = (typeof text === 'string' ? text : input).trim();
    if (!msg) return;

    setMessages((prev) => [...prev, { role: 'user', text: msg }]);
    setInput('');
    setTyping(true);

    try {
      const response = await api.post('/chat', { message: msg });
      if (response.data?.success) {
        setMessages((prev) => [...prev, { role: 'bot', text: response.data.data.response }]);
      } else {
        setMessages((prev) => [...prev, { role: 'bot', text: 'Sorry, I encountered an issue. Please try again.' }]);
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages((prev) => [...prev, { role: 'bot', text: 'Error connecting to the academic assistant service.' }]);
    } finally {
      setTyping(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Box sx={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column', p: { xs: 1.5, md: 3 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
        <Box sx={{ p: 1, borderRadius: 2, bgcolor: '#e0e7ff', color: '#4338ca' }}>
          <SmartToy sx={{ fontSize: 26 }} />
        </Box>
        <Box>
          <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: '-0.5px' }}>
            AI Academic Planning Assistant
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Context-aware academic intelligence for {user?.department}
          </Typography>
        </Box>
      </Box>

      <Card sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', borderRadius: 3, border: '1px solid #e2e8f0', boxShadow: '0 4px 16px rgba(0,0,0,0.05)' }}>
        <CardContent sx={{ flex: 1, overflow: 'auto', p: 3, bgcolor: '#f8fafc' }}>
          {messages.map((msg, i) => (
            <Box
              key={i}
              sx={{
                display: 'flex',
                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                mb: 2.5,
              }}
            >
              {msg.role === 'bot' && (
                <Avatar sx={{ width: 36, height: 36, bgcolor: '#6366f1', mr: 1.5, mt: 0.5, boxShadow: '0 2px 8px rgba(99,102,241,0.4)' }}>
                  <SmartToy sx={{ fontSize: 20 }} />
                </Avatar>
              )}
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  maxWidth: '75%',
                  bgcolor: msg.role === 'user' ? '#6366f1' : 'white',
                  color: msg.role === 'user' ? 'white' : '#1e293b',
                  borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                  border: msg.role === 'user' ? 'none' : '1px solid #e2e8f0',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
                }}
              >
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6, fontSize: '14px' }}>
                  {msg.text}
                </Typography>
              </Paper>
              {msg.role === 'user' && (
                <Avatar sx={{ width: 36, height: 36, bgcolor: '#0284c7', ml: 1.5, mt: 0.5 }}>
                  <Person sx={{ fontSize: 20 }} />
                </Avatar>
              )}
            </Box>
          ))}

          {typing && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              <Avatar sx={{ width: 36, height: 36, bgcolor: '#6366f1' }}>
                <SmartToy sx={{ fontSize: 20 }} />
              </Avatar>
              <Paper sx={{ p: 1.5, bgcolor: 'white', borderRadius: '18px 18px 18px 4px', border: '1px solid #e2e8f0' }}>
                <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
                  <CircularProgress size={14} /> SAC AI is analyzing your academic data...
                </Typography>
              </Paper>
            </Box>
          )}
          <div ref={messagesEndRef} />
        </CardContent>

        <Box sx={{ p: 2, borderTop: '1px solid #e2e8f0', bgcolor: 'white' }}>
          <Box sx={{ display: 'flex', gap: 1, mb: 1.5, flexWrap: 'wrap' }}>
            {suggestions.map((s) => (
              <Chip
                key={s}
                label={s}
                size="small"
                variant="outlined"
                icon={<AutoAwesome sx={{ fontSize: '14px !important', color: '#6366f1' }} />}
                onClick={() => handleSend(s)}
                sx={{
                  cursor: 'pointer',
                  fontWeight: 600,
                  bgcolor: '#f8fafc',
                  borderColor: '#e2e8f0',
                  '&:hover': { bgcolor: '#e0e7ff', borderColor: '#6366f1' },
                }}
              />
            ))}
          </Box>
          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Ask anything about timetable, attendance, marks, assignments..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              multiline
              maxRows={3}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
            />
            <IconButton
              color="primary"
              onClick={() => handleSend()}
              disabled={!input.trim() || typing}
              sx={{
                bgcolor: '#6366f1',
                color: 'white',
                width: 44,
                height: 44,
                borderRadius: 2.5,
                '&:hover': { bgcolor: '#4f46e5' },
                '&.Mui-disabled': { bgcolor: '#cbd5e1', color: 'white' },
              }}
            >
              <Send sx={{ fontSize: 20 }} />
            </IconButton>
          </Box>
        </Box>
      </Card>
    </Box>
  );
}
