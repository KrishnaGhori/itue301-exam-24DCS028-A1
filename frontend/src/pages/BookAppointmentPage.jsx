import { useEffect, useState } from "react";
import Loading from "../components/Loading";
import { useAuth } from "../context/useAuth";
import { apiRequest } from "../services/api";

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("09:00");
  const [visitType, setVisitType] = useState("in-person");
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest("/doctors")
      .then((data) => {
        if (active) setDoctors(data.doctors);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoadingDoctors(false);
      });
    return () => { active = false; };
  }, []);

  const selectedDoctor = doctors.find((doctor) => doctor._id === doctorId);
  const payableFee = selectedDoctor
    ? (visitType === "video"
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee)
    : 0;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      const data = await apiRequest("/appointments", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType })
      });
      setSuccess(`Appointment booked successfully. Appointment number: ${data.appointment.appointmentNo}`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingDoctors) return <Loading message="Loading doctors..." />;

  return (
    <section className="content-layout">
      <div className="page-heading">
        <span className="eyebrow">NEW APPOINTMENT</span>
        <h1>Book an appointment</h1>
      </div>
      <form className="form-card" onSubmit={handleSubmit}>
        {success && <div className="success-message">{success}</div>}
        {error && <div className="error-message">{error}</div>}
        <label>Doctor
          <select value={doctorId} onChange={(event) => setDoctorId(event.target.value)} required>
            <option value="">Select a doctor</option>
            {doctors.map((doctor) => (
              <option key={doctor._id} value={doctor._id} disabled={!doctor.isAvailable}>
                {doctor.name} - {doctor.specialization} (₹{doctor.consultationFee})
                {!doctor.isAvailable ? " - unavailable" : ""}
              </option>
            ))}
          </select>
        </label>
        <label>Date
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
        </label>
        <label>Time Slot
          <select value={timeSlot} onChange={(event) => setTimeSlot(event.target.value)}>
            {["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30"].map((slot) => (
              <option key={slot} value={slot}>{slot}</option>
            ))}
          </select>
        </label>
        <label>Visit Type
          <select value={visitType} onChange={(event) => setVisitType(event.target.value)}>
            <option value="in-person">In-person</option>
            <option value="video">Video</option>
          </select>
        </label>
        <div className="fee-box">Payable fee: <strong>₹{payableFee}</strong></div>
        <button className="primary-button" type="submit" disabled={submitting || !doctorId}>
          {submitting ? "Booking..." : "Book Appointment"}
        </button>
      </form>
    </section>
  );
}
