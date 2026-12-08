require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const requestLogger = require("./middleware/requestLogger");
const errorHandler = require("./middleware/errorHandler");

const app = express();
app.use(cors());
app.use(express.json());
app.use(requestLogger);

require("./listeners/reminderListener");

app.use("/api/v1/auth", require("./routes/authRoutes"));
app.use("/api/v1/doctors", require("./routes/doctorRoutes"));
app.use("/api/v1/appointments", require("./routes/appointmentRoutes"));

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Endpoint not found" });
});
app.use(errorHandler);

const port = process.env.PORT || 5000;

const start = async () => {
  try {
    await connectDB();
    await require("./models/Appointment").syncIndexes();
    app.listen(port, () => console.log(`MediSlot backend running on port ${port}`));
  } catch (error) {
    console.error("Unable to start server:", error.message);
    process.exit(1);
  }
};

start();
