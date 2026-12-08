export default function DoctorPanel() {
  return (
    <section className="content-layout">
      <div className="page-heading">
        <span className="eyebrow">DOCTOR WORKSPACE</span>
        <h1>Doctor dashboard</h1>
      </div>
      <div className="doctor-placeholder">
        <h2>Appointment status updates</h2>
        <p>Use the status API to move an appointment through the clinic workflow.</p>
        <span className="workflow">booked → checked-in → in-consultation → completed</span>
      </div>
    </section>
  );
}
