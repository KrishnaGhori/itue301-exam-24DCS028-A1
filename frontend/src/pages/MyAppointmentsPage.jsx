import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppointmentCard from "../components/AppointmentCard";
import Loading from "../components/Loading";
import { useAuth } from "../context/useAuth";
import { apiRequest } from "../services/api";

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("All");
  const [type, setType] = useState("All");
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await apiRequest("/appointments/my", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (active) setAppointments(data.appointments);
      } catch (requestError) {
        if (requestError.status === 401) {
          logout();
          navigate("/", { replace: true });
          return;
        }
        if (active) setError("Unable to load your appointments. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    const appointment = appointments.find((item) => item.appointmentNo === appointmentNo);
    if (!appointment) return;
    try {
      const data = await apiRequest(`/appointments/${appointment._id}/cancel`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` }
      });
      setAppointments((current) =>
        current.map((item) => item._id === data.appointment._id ? data.appointment : item)
      );
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const filtered = appointments.filter((appointment) =>
    (status === "All" || appointment.status === status) &&
    (type === "All" || appointment.visitType === type)
  );

  if (loading) return <Loading message="Loading your appointments..." />;

  return (
    <section className="content-layout">
      <div className="page-heading">
        <span className="eyebrow">PATIENT DASHBOARD</span>
        <h1>My appointments</h1>
      </div>
      {error && <div className="error-message">{error}</div>}
      <div className="filters">
        <label>Status
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            {["All", "booked", "checked-in", "in-consultation", "completed", "cancelled"].map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
        <label>Visit Type
          <select value={type} onChange={(event) => setType(event.target.value)}>
            {["All", "in-person", "video"].map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
      </div>
      {filtered.length === 0 ? (
        <div className="empty-state">
          <h3>No appointments found</h3>
          <p>Try changing your filters or book a new appointment.</p>
        </div>
      ) : (
        <div className="appointment-grid">
          {filtered.map((appointment) => (
            <AppointmentCard
              key={appointment._id}
              appointmentNo={appointment.appointmentNo}
              doctorName={appointment.doctorId?.name || "Unknown doctor"}
              date={appointment.date}
              timeSlot={appointment.timeSlot}
              visitType={appointment.visitType}
              status={appointment.status}
              fee={appointment.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
