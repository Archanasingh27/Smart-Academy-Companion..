import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Chip,
  Grid,
  LinearProgress,
  Divider,
  Alert,
} from "@mui/material";
import {
  ArrowBack,
  CalendarMonth,
  LocationOn,
  AccessTime,
  People,
  Person,
  Download,
} from "@mui/icons-material";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchEventDetails() {
      try {
        const res = await api.get(`/events/${id}`);
        setEvent(res.data.data);
      } catch (err) {
        console.error("Failed to fetch event details", err);
        setError("Event not found");
      } finally {
        setLoading(false);
      }
    }
    fetchEventDetails();
  }, [id]);

  const handleRegister = async () => {
    try {
      const res = await api.post(`/events/${id}/register`);
      if (res.data.success) {
        setEvent((prev) => ({
          ...prev,
          registered: true,
          registeredStudents: [...prev.registeredStudents, user._id],
        }));
      }
    } catch (err) {
      console.error("Failed to register for event", err);
    }
  };

  if (loading) return <LinearProgress />;

  if (error || !event) {
    return (
      <Box>
        <Button startIcon={<ArrowBack />} onClick={() => navigate("/events")}>
          Back to Events
        </Button>
        <Typography variant="h6" sx={{ mt: 2 }}>
          {error || "Event not found"}
        </Typography>
      </Box>
    );
  }

  const registered =
    event.registered ||
    event.registeredStudents?.some(
      (s) => s.toString?.() === user?._id || s === user?._id,
    );
  const currentParts =
    event.currentParticipants || event.registeredStudents?.length || 0;

  return (
    <Box>
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate("/events")}
        sx={{ mb: 2 }}
      >
        Back to Events
      </Button>

      {registered && (
        <Alert severity="success" sx={{ mb: 2 }}>
          You are registered for this event! Check your email for confirmation.
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Card>
            <CardContent>
              <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>
                {event.title}
              </Typography>
              <Typography variant="body1" sx={{ mb: 3, lineHeight: 1.8 }}>
                {event.description}
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" sx={{ mb: 1 }}>
                Event Details
              </Typography>
              <Grid container spacing={2}>
                {[
                  {
                    icon: <CalendarMonth />,
                    label: "Date",
                    value: new Date(event.date).toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    }),
                  },
                  { icon: <AccessTime />, label: "Time", value: event.time },
                  { icon: <LocationOn />, label: "Venue", value: event.venue },
                  {
                    icon: <Person />,
                    label: "Organizer",
                    value: event.organizer,
                  },
                ].map((detail) => (
                  <Grid size={{ xs: 12, sm: 6 }} key={detail.label}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        p: 1.5,
                        bgcolor: "grey.50",
                        borderRadius: 2,
                      }}
                    >
                      {detail.icon}
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          {detail.label}
                        </Typography>
                        <Typography variant="body2" fontWeight={500}>
                          {detail.value}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Registration
              </Typography>
              <Box
                sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}
              >
                <People color="action" />
                <Typography variant="body2">
                  {currentParts}/{event.maxParticipants} registered
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={(currentParts / event.maxParticipants) * 100}
                sx={{ height: 6, borderRadius: 3, mb: 2 }}
              />
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Registration deadline:{" "}
                {new Date(event.registrationDeadline).toLocaleDateString()}
              </Typography>
              {registered ? (
                <>
                  <Chip
                    label="Registered"
                    color="success"
                    sx={{ mb: 2, width: "100%" }}
                  />
                  <Button variant="outlined" fullWidth startIcon={<Download />}>
                    Download Certificate
                  </Button>
                </>
              ) : (
                <Button
                  variant="contained"
                  fullWidth
                  size="large"
                  onClick={handleRegister}
                >
                  Register Now
                </Button>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
