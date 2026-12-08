import React from "react";

const statusColours = {
  booked: "#2563eb",
  "checked-in": "#0d9488",
  "in-consultation": "#ea580c",
  completed: "#16a34a",
  cancelled: "#6b7280"
};

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel
}) {
  const formattedDate = date
    ? new Date(date).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "UTC"
      })
    : "-";

  return (
    <article className="appointment-card">
      <div className="appointment-card-header">
        <div>
          <span className="appointment-number">{appointmentNo}</span>
          <h3>{doctorName}</h3>
        </div>
        <span
          className="status-badge"
          style={{ backgroundColor: statusColours[status] || "#6b7280" }}
        >
          {status}
        </span>
      </div>
      <div className="appointment-details">
        <span><strong>Date:</strong> {formattedDate}</span>
        <span><strong>Time:</strong> {timeSlot}</span>
        <span><strong>Fee:</strong> ₹{fee}</span>
        {visitType === "video" && <span className="video-tag">VIDEO</span>}
      </div>
      {status === "booked" && (
        <button
          type="button"
          className="cancel-button"
          onClick={() => onCancel(appointmentNo)}
        >
          Cancel
        </button>
      )}
    </article>
  );
}
