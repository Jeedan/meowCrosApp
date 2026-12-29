import { StyleSheet, Text, View } from "react-native";
import { DateTimePickerAndroid } from "@react-native-community/datetimepicker";

import Button from "../Button";
import { colors, spacing, typography } from "@/styles/global";
import {
  Control,
  FieldPath,
  FieldValues,
  useController,
} from "react-hook-form";

type TimePickerProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
};

export default function TimePicker<T extends FieldValues>({
  control,
  name,
  label,
}: TimePickerProps<T>) {
  const {
    field: { onChange, onBlur, value },
  } = useController({
    control,
    name,
  });

  const showTimepicker = () => {
    showMode("time");
  };

  const timeStringToDate = (time: string) => {
    if (!time) return new Date();
    const [hours, minutes] = time.split(":").map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date;
  };

  const dateToTimeString = (date: Date) => {
    //we want 2 values HH 07:00 but date only returns 7
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
  };

  //   const [date, setDate] = useState(timeStringToDate(value));

  // set the local state Date variable
  // convert the local state variable to string
  // for Zod validation and storage
  // pass string to value from useController
  const setDateHandler = (selectedDate: Date) => {
    // setDate(selectedDate);
    onChange(dateToTimeString(selectedDate));
    console.log(dateToTimeString(selectedDate));
  };

  const showMode = (currentMode: "date" | "time") => {
    DateTimePickerAndroid.open({
      value: timeStringToDate(value),
      onChange: (event, selectedDate) => {
        console.log("Picker event:", event.type);
        console.log("Selected date:", selectedDate);

        if (event.type === "set" && selectedDate) {
          const newTime = dateToTimeString(selectedDate);
          console.log("New time:", newTime);
          onChange(newTime);
        }
      },
      mode: currentMode,
      is24Hour: true,
    });
  };

  return (
    <View>
      <Button style={styles.buttonContainer} onPress={showTimepicker}>
        <View style={styles.row}>
          <Text style={styles.labelText}>{label}</Text>
          <Text style={styles.labelText}>{value}</Text>
        </View>
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },

  buttonContainer: {
    backgroundColor: colors.cardForeGround,
    width: "auto",
  },

  labelText: {
    color: colors.text,
    fontSize: typography.bodyLarge,
  },
});
