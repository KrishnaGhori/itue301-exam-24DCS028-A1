const appointmentEvents = require("../events/appointmentEvents");

const timestamp = () => new Date().toISOString();

appointmentEvents.on("appointment-booked", async (data) => {
  console.log(`[REMINDER] start ${timestamp()}`);
  try {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.log(
      `[REMINDER] done ${timestamp()} | ${data.appointmentNo} | ${data.doctorName} | ${data.date} | ${data.timeSlot}`
    );
  } catch (error) {
    console.error(`[REMINDER] error ${timestamp()} | ${error.message}`);
  }
});

module.exports = appointmentEvents;
