import { colors, radius, spacing, typography } from "@/styles/global";
import {
	FieldValues,
	Path,
	RegisterOptions,
	useController,
	Control,
	FieldPath,
} from "react-hook-form";
import {
	KeyboardTypeOptions,
	StyleProp,
	StyleSheet,
	Text,
	TextInput,
	TextStyle,
	View,
	ViewStyle,
} from "react-native";
import { convertToNumber } from "@/utils/convertToNumber";
import { useState } from "react";

type FormInputProps<T extends FieldValues> = {
	control: Control<T>;
	name: FieldPath<T>;
	fieldContainerStyle?: StyleProp<ViewStyle>;
	inputStyle?: StyleProp<TextStyle>;
	label?: string;
	placeholder: string;
	secureTextEntry?: boolean;
	keyboardType?: KeyboardTypeOptions | undefined;
	rules?: Omit<
		RegisterOptions<T, Path<T>>,
		"setValueAs" | "disabled" | "valueAsNumber" | "valueAsDate"
	>;
	emptyValue?: number | null;
};

export default function FormInput<T extends FieldValues>({
	control,
	name,
	label,
	fieldContainerStyle,
	inputStyle,
	placeholder,
	secureTextEntry = false,
	keyboardType = "default",
	rules,
	emptyValue = undefined,
}: FormInputProps<T>) {
	const {
		field: { onChange, onBlur, value },
		fieldState: { error },
	} = useController({
		control,
		name,
		rules,
	});
	const isNumeric = keyboardType === "numeric";

	const [displayString, setDisplayString] = useState(String(value ?? ""));

	const converedToNumber = (text: string) => {
		if (isNumeric) {
			const num = text === "" ? emptyValue : convertToNumber(text);

			onChange(num);
		} else {
			onChange(text);
		}
	};

	return (
		<View style={[styles.fieldContainer, fieldContainerStyle]}>
			{label ? <Text style={styles.label}>{label}</Text> : null}
			<View style={styles.inputRow}>
				<TextInput
					style={[styles.inputs, inputStyle]}
					placeholder={placeholder}
					placeholderTextColor={colors.textSecondary}
					secureTextEntry={secureTextEntry}
					onBlur={() => {
						onBlur();
					}}
					onChangeText={(text) => {
						setDisplayString(text);
						converedToNumber(text);
					}}
					value={displayString}
					keyboardType={keyboardType}
					accessibilityLabel={label}
					autoCapitalize="none"
					autoCorrect={false}
				/>
			</View>
			{error && <Text style={styles.errors}>{error.message}</Text>}
		</View>
	);
}

const styles = StyleSheet.create({
	fieldContainer: {
		marginBottom: spacing.lg,
		width: "100%",
	},

	label: {
		color: colors.text,
		fontSize: typography.bodyLarge,
		marginBottom: spacing.md,
	},

	inputs: {
		minHeight: 52,
		borderColor: colors.textSecondary,
		borderWidth: StyleSheet.hairlineWidth,
		borderRadius: radius.sm,
		color: colors.text,
		paddingHorizontal: spacing.md,
		paddingVertical: spacing.sm,
		fontSize: typography.bodyLarge,
	},

	errors: {
		color: colors.alert,
		marginTop: spacing.xs,
		flexWrap: "wrap",
	},

	inputRow: {
		justifyContent: "center",
		minHeight: 56,
	},
});
