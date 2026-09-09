import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  LinearProgress,
  Tabs,
  Tab,
} from "@mui/material";
import {
  CalendarMonth,
  LocationOn,
  People,
  AccessTime,
  AddCircle,
} from "@mui/icons-material";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const typeColors = {
  hackathon: "#f44336",
  guest_lecture: "#1565c0",
  workshop: "#ff9800",
  cultural: "#7c4dff",
  placement: "#4caf50",
};
const typeLabels = {
  hackathon: "Hackathon",
  guest_lecture: "Guest Lecture",
  workshop: "Workshop",
  cultural: "Cultural",
  placement: "Placement",
};

export default function EventCalendar() {
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);
  const [eventList, setEventList] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await api.get("/events");
      setEventList(res.data.data);
    } catch (err) {
      console.error("Failed to fetch events", err);
    } finally {
      setLoading(false);
    }
  };

  const types = ["all", ...new Set(eventList.map((e) => e.type))];
  const filtered =
    tab === 0 ? eventList : eventList.filter((e) => e.type === types[tab]);

  const handleRegister = async (id) => {
    try {
      const res = await api.post(`/events/${id}/register`);
      if (res.data.success) {
        setEventList((prev) =>
          prev.map((e) =>
            e._id === id
              ? {
                  ...e,
                  registered: true,
                  registeredStudents: [...e.registeredStudents, user._id],
                }
              : e,
          ),
        );
      }
    } catch (err) {
      console.error("Failed to register for event", err);
    }
  };

  if (loading) return <LinearProgress />;

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Typography variant="h5">Events</Typography>
        {user?.role === "faculty" && (
          <Button
            variant="contained"
            startIcon={<AddCircle />}
            onClick={() => navigate("/faculty/events")}
          >
            Create Event
          </Button>
        )}
      </Box>

      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        sx={{ mb: 3 }}
        variant="scrollable"
        scrollButtons="auto"
      >
        <Tab label="All Events" />
        {types.slice(1).map((t) => (
          <Tab key={t} label={typeLabels[t]} />
        ))}
      </Tabs>

      <Grid container spacing={3}>
        {filtered.map((event) => {
          const isRegistered =
            event.registered ||
            event.registeredStudents?.some(
              (s) => s.toString?.() === user?._id || s === user?._id,
            );
          const currentParts =
            event.currentParticipants || event.registeredStudents?.length || 0;
          return (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={event._id || event.id}>
              <Card
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  "&:hover": { boxShadow: 6 },
                  transition: "box-shadow 0.2s",
                }}
              >
                <Box
                  sx={{
                    height: 8,
                    bgcolor: typeColors[event.type] || "#1565c0",
                  }}
                />
                <CardContent sx={{ flex: 1 }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 1,
                    }}
                  >
                    <Chip
                      label={typeLabels[event.type]}
                      size="small"
                      sx={{ bgcolor: typeColors[event.type], color: "white" }}
                    />
                    {isRegistered && (
                      <Chip label="Registered" size="small" color="success" />
                    )}
                  </Box>
                  <Typography variant="h6" sx={{ mb: 1, fontSize: 16 }}>
                    {event.title}
                  </Typography>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                      mb: 0.5,
                    }}
                  >
                    <CalendarMonth fontSize="small" color="action" />
                    <Typography variant="body2" color="text.secondary">
                      {new Date(event.date).toLocaleDateString("en-US", {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                      mb: 0.5,
                    }}
                  >
                    <AccessTime fontSize="small" color="action" />
                    <Typography variant="body2" color="text.secondary">
                      {event.time}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                      mb: 1,
                    }}
                  >
                    <LocationOn fontSize="small" color="action" />
                    <Typography variant="body2" color="text.secondary">
                      {event.venue}
                    </Typography>
                  </Box>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      mb: 1.5,
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {event.description}
                  </Typography>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                      mb: 0.5,
                    }}
                  >
                    <People fontSize="small" color="action" />
                    <Typography variant="body2" color="text.secondary">
                      {currentParts}/{event.maxParticipants} registered
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={(currentParts / event.maxParticipants) * 100}
                    sx={{ height: 4, borderRadius: 2 }}
                  />
                </CardContent>
                <CardActions sx={{ p: 2, pt: 0 }}>
                  <Button
                    size="small"
                    onClick={() => navigate(`/events/${event._id || event.id}`)}
                  >
                    Details
                  </Button>
                  {!isRegistered && (
                    <Button
                      size="small"
                      variant="contained"
                      onClick={() => handleRegister(event._id || event.id)}
                    >
                      Register
                    </Button>
                  )}
                </CardActions>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
}
