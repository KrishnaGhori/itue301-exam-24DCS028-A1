const NodeCache = require("node-cache");
const mongoose = require("mongoose");
const Doctor = require("../models/Doctor");

const cache = new NodeCache({ stdTTL: 60 });
const cacheKey = "doctors:all";

exports.getDoctors = async (req, res, next) => {
  try {
    const cached = cache.get(cacheKey);
    if (cached) {
      res.set("X-Cache", "HIT");
      return res.status(200).json({ success: true, doctors: cached });
    }
    const doctors = await Doctor.find().sort({ name: 1 });
    cache.set(cacheKey, doctors);
    res.set("X-Cache", "MISS");
    res.status(200).json({ success: true, doctors });
  } catch (error) {
    next(error);
  }
};

exports.updateDoctorAvailability = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid doctor ID" });
    }
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: "Doctor not found" });
    }
    if (typeof req.body.isAvailable === "boolean") {
      doctor.isAvailable = req.body.isAvailable;
    } else {
      doctor.isAvailable = !doctor.isAvailable;
    }
    await doctor.save();
    cache.del(cacheKey);
    res.status(200).json({ success: true, doctor });
  } catch (error) {
    next(error);
  }
};
