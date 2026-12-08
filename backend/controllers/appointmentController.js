const mongoose = require("mongoose");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const generateAppointmentNo = require("../utils/generateAppointmentNo");
const appointmentEvents = require("../events/appointmentEvents");

const toUtcMidnight = (value) => {
  const date = new Date(value);
  date.setUTCHours(0, 0, 0, 0);
  return date;
};

exports.createAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(400).json({ success: false, message: "Doctor does not exist" });
    }
    if (!doctor.isAvailable) {
      return res.status(400).json({ success: false, message: "Doctor is unavailable" });
    }

    const appointmentDate = toUtcMidnight(date);
    const clash = await Appointment.findOne({
      doctorId,
      date: appointmentDate,
      timeSlot,
      status: { $ne: "cancelled" }
    });
    if (clash) {
      return res.status(409).json({ success: false, message: "This slot is already booked" });
    }

    const fee = visitType === "video"
      ? Math.round(doctor.consultationFee * 0.8)
      : doctor.consultationFee;

    const appointment = await Appointment.create({
      appointmentNo: generateAppointmentNo(),
      patientId: req.user.id,
      doctorId,
      date: appointmentDate,
      timeSlot,
      visitType,
      fee,
      status: "booked"
    });

    appointmentEvents.emit("appointment-booked", {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: appointmentDate.toISOString().slice(0, 10),
      timeSlot
    });

    const populated = await Appointment.findById(appointment._id)
      .populate("doctorId", "name specialization");
    res.status(201).json({ success: true, appointment: populated });
  } catch (error) {
    next(error);
  }
};

exports.myAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .populate("doctorId", "name specialization")
      .sort({ date: -1, timeSlot: 1 });
    res.status(200).json({ success: true, appointments });
  } catch (error) {
    next(error);
  }
};

exports.cancelAppointment = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid appointment ID" });
    }
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: "Appointment not found" });
    }
    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: "You can only cancel your own appointment" });
    }
    if (appointment.status !== "booked") {
      return res.status(400).json({ success: false, message: "Only booked appointments can be cancelled" });
    }
    appointment.status = "cancelled";
    await appointment.save();
    await appointment.populate("doctorId", "name specialization");
    res.status(200).json({ success: true, appointment });
  } catch (error) {
    next(error);
  }
};

exports.updateAppointmentStatus = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid appointment ID" });
    }
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: "Appointment not found" });
    }
    const transitions = {
      booked: "checked-in",
      "checked-in": "in-consultation",
      "in-consultation": "completed"
    };
    const nextStatus = transitions[appointment.status];
    if (!nextStatus) {
      return res.status(400).json({ success: false, message: "Appointment cannot move forward" });
    }
    if (req.body.status && req.body.status !== nextStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid transition. The next status is ${nextStatus}`
      });
    }
    appointment.status = nextStatus;
    await appointment.save();
    await appointment.populate("doctorId", "name specialization");
    res.status(200).json({ success: true, appointment });
  } catch (error) {
    next(error);
  }
};
