import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Tab,
  Tabs,
  MenuItem,
  Alert,
} from "@mui/material";
import { SmartToy, Person, School, Security } from "@mui/icons-material";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

export default function Register() {
  const [tab, setTab] = useState(0); // 0: Student, 1: Faculty, 2: Admin
  const [departments, setDepartments] = useState([
    { name: "Computer Science and Engineering", code: "CSE" },
    { name: "Electronics and Communication Engineering", code: "ECE" },
  ]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    department: "Computer Science and Engineering",
    phone: "",
    // Student
    rollNo: "",
    semester: 5,
    section: "A",
    // Faculty
    empId: "",
    designation: "Assistant Professor",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDepts = async () => {
      try {
        const res = await api.get("/departments");
        if (res.data?.data?.departments && res.data.data.departments.length > 0) {
          setDepartments(res.data.data.departments);
          setFormData((prev) => ({
            ...prev,
            department: prev.department || res.data.data.departments[0].name,
          }));
        }
      } catch (err) {
        // use fallback departments
      }
    };
    fetchDepts();
  }, []);

  const handleInputChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    const role = tab === 0 ? "student" : tab === 1 ? "faculty" : "admin";
    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      password: formData.password,
      role,
      department: formData.department,
      phone: formData.phone,
    };

    if (role === "student") {
      payload.rollNo = formData.rollNo.trim();
      payload.semester = Number(formData.semester);
      payload.section = formData.section;
    } else if (role === "faculty") {
      payload.empId = formData.empId.trim();
      payload.designation = formData.designation;
    }

    const result = await register(payload);
    setLoading(false);

    if (result.success) {
      setSuccess(result.message || "Registration successful! Redirecting to login...");
      setTimeout(() => navigate("/login"), 1800);
    } else {
      setError(result.message);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #312e81 100%)",
        p: 2,
      }}
    >
      <Card sx={{ width: "100%", maxWidth: 520, borderRadius: 4, boxShadow: "0 20px 40px rgba(0,0,0,0.3)" }}>
        <CardContent sx={{ p: { xs: 3, sm: 4.5 } }}>
          <Box sx={{ textAlign: "center", mb: 3 }}>
            <Box
              sx={{
                width: 50,
                height: 50,
                borderRadius: 2.5,
                bgcolor: "primary.main",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                mb: 1.5,
              }}
            >
              <SmartToy sx={{ fontSize: 28, color: "white" }} />
            </Box>
            <Typography variant="h5" fontWeight={800}>
              Create SAC Account
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Join your university academic companion
            </Typography>
          </Box>

          <Tabs
            value={tab}
            onChange={(_, v) => { setTab(v); setError(""); }}
            variant="fullWidth"
            sx={{
              mb: 3,
              bgcolor: "#f1f5f9",
              borderRadius: 2.5,
              p: 0.5,
              "& .MuiTabs-indicator": { display: "none" },
              "& .MuiTab-root": {
                borderRadius: 2,
                fontWeight: 600,
                fontSize: "13px",
                textTransform: "none",
                minHeight: 38,
                "&.Mui-selected": { bgcolor: "white", color: "primary.main", boxShadow: "0 2px 6px rgba(0,0,0,0.06)" },
              },
            }}
          >
            <Tab icon={<Person sx={{ fontSize: 18 }} />} iconPosition="start" label="Student" />
            <Tab icon={<School sx={{ fontSize: 18 }} />} iconPosition="start" label="Faculty" />
            <Tab icon={<Security sx={{ fontSize: 18 }} />} iconPosition="start" label="Admin" />
          </Tabs>

          {success && <Alert severity="success" sx={{ mb: 2.5, borderRadius: 2 }}>{success}</Alert>}
          {error && <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>{error}</Alert>}

          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Full Name"
              required
              sx={{ mb: 2 }}
              value={formData.name}
              onChange={handleInputChange("name")}
            />
            <TextField
              fullWidth
              label="University Email"
              type="email"
              required
              sx={{ mb: 2 }}
              value={formData.email}
              onChange={handleInputChange("email")}
            />

            <TextField
              fullWidth
              label="Department"
              select
              required
              sx={{ mb: 2 }}
              value={formData.department}
              onChange={handleInputChange("department")}
            >
              {departments.map((d) => (
                <MenuItem key={d._id || d.name} value={d.name}>
                  {d.name} ({d.code})
                </MenuItem>
              ))}
            </TextField>

            {tab === 0 && (
              <>
                <TextField
                  fullWidth
                  label="Roll Number / Student ID"
                  required
                  sx={{ mb: 2 }}
                  value={formData.rollNo}
                  onChange={handleInputChange("rollNo")}
                  placeholder="e.g. CS2023015"
                />
                <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
                  <TextField
                    fullWidth
                    label="Semester"
                    select
                    required
                    value={formData.semester}
                    onChange={handleInputChange("semester")}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <MenuItem key={s} value={s}>
                        Semester {s}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    fullWidth
                    label="Section"
                    select
                    required
                    value={formData.section}
                    onChange={handleInputChange("section")}
                  >
                    {["A", "B", "C", "D"].map((sec) => (
                      <MenuItem key={sec} value={sec}>
                        Section {sec}
                      </MenuItem>
                    ))}
                  </TextField>
                </Box>
              </>
            )}

            {tab === 1 && (
              <>
                <TextField
                  fullWidth
                  label="Faculty Employee ID"
                  required
                  sx={{ mb: 2 }}
                  value={formData.empId}
                  onChange={handleInputChange("empId")}
                  placeholder="e.g. FAC2023055"
                />
                <TextField
                  fullWidth
                  label="Designation"
                  select
                  required
                  sx={{ mb: 2 }}
                  value={formData.designation}
                  onChange={handleInputChange("designation")}
                >
                  <MenuItem value="Assistant Professor">Assistant Professor</MenuItem>
                  <MenuItem value="Associate Professor">Associate Professor</MenuItem>
                  <MenuItem value="Professor">Professor</MenuItem>
                  <MenuItem value="Head of Department">Head of Department (HOD)</MenuItem>
                </TextField>
              </>
            )}

            <TextField
              fullWidth
              label="Contact Phone"
              sx={{ mb: 2 }}
              value={formData.phone}
              onChange={handleInputChange("phone")}
            />

            <Box sx={{ display: "flex", gap: 2, mb: 3 }}>
              <TextField
                fullWidth
                label="Password"
                type="password"
                required
                value={formData.password}
                onChange={handleInputChange("password")}
              />
              <TextField
                fullWidth
                label="Confirm Password"
                type="password"
                required
                value={formData.confirmPassword}
                onChange={handleInputChange("confirmPassword")}
              />
            </Box>

            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              sx={{ mb: 2.5, py: 1.5, borderRadius: 2.5, fontWeight: 700 }}
              disabled={loading}
            >
              {loading ? "Registering..." : `Create ${tab === 0 ? "Student" : tab === 1 ? "Faculty" : "Admin"} Account`}
            </Button>
          </form>

          <Typography variant="body2" textAlign="center">
            Already have an account?{" "}
            <Typography
              component={Link}
              to="/login"
              variant="body2"
              sx={{ color: "primary.main", textDecoration: "none", fontWeight: 600 }}
            >
              Sign In
            </Typography>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
