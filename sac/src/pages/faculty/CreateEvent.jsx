import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  Button,
  MenuItem,
  Grid,
  Alert,
  LinearProgress,
} from "@mui/material";
import { Event as EventIcon, ArrowBack } from "@mui/icons-material";
import api from "../../services/api";

const initialFormState = {
  title: "",
  description: "",
  date: "",
  time: "",
  venue: "",
  type: "workshop",
  organizer: "",
  maxParticipants: 100,
  registrationDeadline: "",
};

export default function CreateEvent() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialFormState);
  const [status, setStatus] = useState({
    success: "",
    error: "",
    loading: false,
  });

  const handleChange = (field) => (event) => {
    setFormData((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ success: "", error: "", loading: true });

    if (
      !formData.title ||
      !formData.date ||
      !formData.time ||
      !formData.venue ||
      !formData.type ||
      !formData.organizer
    ) {
      setStatus({
        success: "",
        error: "Please fill in all required fields.",
        loading: false,
      });
      return;
    }

    if (new Date(formData.registrationDeadline) >= new Date(formData.date)) {
      setStatus({
        success: "",
        error: "Registration deadline must be before the event date.",
        loading: false,
      });
      return;
    }

    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        date: new Date(formData.date),
        time: formData.time,
        venue: formData.venue,
        type: formData.type,
        organizer: formData.organizer || "Department",
        maxParticipants: parseInt(formData.maxParticipants) || 100,
        registrationDeadline: new Date(formData.registrationDeadline),
      };

      await api.post("/events", payload);
      setStatus({
        success: "Event created successfully!",
        error: "",
        loading: false,
      });
      setFormData(initialFormState);
      setTimeout(() => navigate("/events"), 2000);
    } catch (error) {
      setStatus({
        success: "",
        error:
          error.response?.data?.message ||
          "Failed to create event. Please try again.",
        loading: false,
      });
    }
  };

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate("/events")}
          variant="text"
        />
        <Typography variant="h5">Create New Event</Typography>
      </Box>

      {status.loading && <LinearProgress sx={{ mb: 2 }} />}
      {status.success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {status.success}
        </Alert>
      )}
      {status.error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {status.error}
        </Alert>
      )}

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Event Title"
                  required
                  value={formData.title}
                  onChange={handleChange("title")}
                  placeholder="e.g., Tech Hackathon 2026"
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  label="Description"
                  value={formData.description}
                  onChange={handleChange("description")}
                  placeholder="Describe the event in detail"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="date"
                  label="Event Date"
                  required
                  InputLabelProps={{ shrink: true }}
                  value={formData.date}
                  onChange={handleChange("date")}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="time"
                  label="Event Time"
                  required
                  InputLabelProps={{ shrink: true }}
                  value={formData.time}
                  onChange={handleChange("time")}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Venue"
                  required
                  value={formData.venue}
                  onChange={handleChange("venue")}
                  placeholder="e.g., Auditorium, Lab-A"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  fullWidth
                  label="Event Type"
                  required
                  value={formData.type}
                  onChange={handleChange("type")}
                >
                  <MenuItem value="hackathon">Hackathon</MenuItem>
                  <MenuItem value="guest_lecture">Guest Lecture</MenuItem>
                  <MenuItem value="workshop">Workshop</MenuItem>
                  <MenuItem value="cultural">Cultural</MenuItem>
                  <MenuItem value="placement">Placement</MenuItem>
                </TextField>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Organizer"
                  value={formData.organizer}
                  onChange={handleChange("organizer")}
                  placeholder="Department or Organization name"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Max Participants"
                  value={formData.maxParticipants}
                  onChange={handleChange("maxParticipants")}
                  inputProps={{ min: 1 }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="date"
                  label="Registration Deadline"
                  required
                  InputLabelProps={{ shrink: true }}
                  value={formData.registrationDeadline}
                  onChange={handleChange("registrationDeadline")}
                />
              </Grid>

              <Grid item xs={12}>
                <Box
                  sx={{ display: "flex", gap: 2, justifyContent: "flex-end" }}
                >
                  <Button
                    variant="outlined"
                    onClick={() => navigate("/events")}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={<EventIcon />}
                    disabled={status.loading}
                  >
                    {status.loading ? "Creating..." : "Create Event"}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
}
