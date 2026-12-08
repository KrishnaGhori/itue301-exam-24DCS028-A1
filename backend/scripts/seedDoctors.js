require("dotenv").config();
const connectDB = require("../config/db");
const Doctor = require("../models/Doctor");

const doctors = [
  { name: "Dr. Asha Patel", specialization: "General Medicine", consultationFee: 600, isAvailable: true },
  { name: "Dr. Rohan Shah", specialization: "Cardiology", consultationFee: 1200, isAvailable: true },
  { name: "Dr. Meera Desai", specialization: "Dermatology", consultationFee: 800, isAvailable: false }
];

const seed = async () => {
  await connectDB();
  await Doctor.deleteMany();
  await Doctor.insertMany(doctors);
  console.log("Seeded 3 doctors");
  process.exit(0);
};

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
