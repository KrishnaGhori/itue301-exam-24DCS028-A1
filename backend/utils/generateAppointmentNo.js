const generateAppointmentNo = () => {
  const timestamp = Date.now();
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `MS${timestamp}${randomDigits}`;
};

module.exports = generateAppointmentNo;
