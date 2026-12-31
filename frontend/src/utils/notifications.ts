export function reminderTimes(
  startTime: string,
  endTime: string,
  intervalMinutes: number
): string[] {
  if (!Number.isInteger(intervalMinutes) || intervalMinutes <= 0) {
    throw new Error("Interval must be a positive integer");
  }

  const reminderTimes: string[] = [];
  const [startHours, startMinutes] = startTime.split(":").map(Number);
  const [endHours, endMinutes] = endTime.split(":").map(Number);

  if (
    !Number.isInteger(startHours) ||
    !Number.isInteger(startMinutes) ||
    !Number.isInteger(endHours) ||
    !Number.isInteger(endMinutes)
  ) {
    throw new Error("Hours and minutes must be integers");
  }

  if (startHours > 23 || startHours < 0 || endHours > 23 || endHours < 0) {
    throw new Error("Hours must be between 0 and 23");
  }

  if (startMinutes > 59 || startMinutes < 0 || endMinutes > 59 || endMinutes < 0) {
    throw new Error("Minutes must be between 0 and 59");
  }

  const totalStartMinutes = startHours * 60 + startMinutes;
  const totalEndMinutes = endHours * 60 + endMinutes;

  if (totalStartMinutes >= totalEndMinutes) {
    throw new Error("Start time must be before end time");
  }

  for (
    let currentMinutes = totalStartMinutes;
    currentMinutes <= totalEndMinutes;
    currentMinutes += intervalMinutes
  ) {
    const hours = Math.floor(currentMinutes / 60);
    const minutes = currentMinutes % 60;
    const formattedTime = `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
    reminderTimes.push(formattedTime);
  }

  return reminderTimes;
}
