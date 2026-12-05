import Button from "@/components/Button";
import FormInput from "@/components/forms/FormInput";
import ConfirmDeleteModal from "@/components/modals/ConfirmDeleteModal";
import { authClient } from "@/lib/auth-client";
import { colors, radius, spacing, typography } from "@/styles/global";
import { queryKeys } from "@/utils/constants";
import { zodResolver } from "@hookform/resolvers/zod";
import {
	AccountSettingsPatch,
	accountSettingsPatchSchema,
} from "@shared/index";
import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import React, { useCallback, useState } from "react";
import { FieldPath, useForm } from "react-hook-form";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";

// input field ---- Cancel Save
// cancel and save will be icons
// when cancel is hit set "editMode" to false and just showcase the standard UI
export default function AccountScreen() {
	const { data: session } = authClient.useSession();
	const queryClient = useQueryClient();

	if (!session) {
		router.replace("/settings/signIn");
		//	return null;
	}

	const user = session?.user;

	if (user === undefined) {
		router.replace("/settings/signIn");
	}
	// TODO: hide password if the user signed up via email and password
	// set to no password if they used oAUTH
	const accountOptions = [
		{ name: "name", label: "Name", text: user?.name },
		{ name: "email", label: "Email", text: user?.email },
		{ name: "password", label: "Password", text: "********" },
	] as const;

	// fields for individual editing
	// null for normal display only
	const [editingField, setEditingField] = useState<
		"name" | "email" | "password" | null
	>(null);

	// TODO: create Account Settings Patch Schema
	const { control, resetField, getValues, trigger, setError } =
		useForm<AccountSettingsPatch>({
			defaultValues: {
				name: user?.name ?? "",
				email: user?.email ?? "",
				password: "",
			},
			resolver: zodResolver(accountSettingsPatchSchema),
		});

	// manually validate each input with trigger
	// otherwise we will set off zod errors requiring each fields error parsing
	async function saveField(item: (typeof accountOptions)[number]) {
		// validation
		const isValid = await trigger(item.name);
		if (!isValid) return;

		const value = getValues(item.name);
		const result = accountSettingsPatchSchema.safeParse({
			[item.name]: value,
		});

		if (!result.success) {
			for (const issue of result.error.issues) {
				const field = issue.path[0];

				if (typeof field === "string") {
					setError(field as FieldPath<AccountSettingsPatch>, {
						type: "schema",
						message: issue.message,
					});
				}
			}
			return;
		}

		const payload: AccountSettingsPatch = result.data;

		if (item.name === "name") {
			const { error: userUpdateError } = await authClient.updateUser({
				name: payload.name,
			});

			if (userUpdateError) {
				console.error("updated user failed: ", userUpdateError);
				return;
			}

			// save and close editing
			console.log("save edit:", payload.name);
			setEditingField(null);
		}

		if (item.name === "email" && payload.email) {
			if (payload.email === user?.email) return;
			const { error: userEmailError } = await authClient.changeEmail({
				newEmail: payload.email,
				callbackURL: "/dashboard", // to redirect after verification
			});

			if (userEmailError) {
				console.error("change email failed:", userEmailError);
				return;
			}

			// save and close editing
			console.log("save edit:", payload.email);
			setEditingField(null);
		}

		// if (payload.password !== "") {
		// 	const { data, error } = await authClient.changePassword({
		// 		newPassword: payload.password, // required, The new password to set
		// 		currentPassword: profile.password, // required, The current user password
		// 		revokeOtherSessions: true, // When set to true, all other active sessions for this user will be invalidated
		// 	});

		// 	console.error("change password failed:", error);
		// }
	}

	// modal code
	const [pendingDelete, setPendingDelete] = useState<{
		userId: string;
	} | null>(null);

	const requestDelete = useCallback((userId: string) => {
		setPendingDelete({ userId });
	}, []);

	const dismissDelete = useCallback(() => {
		setPendingDelete(null);
	}, []);

	const confirmDelete = useCallback(() => {
		if (!pendingDelete) return;

		// TODO: add deleteUser function
		// replace null with the function in the depency array
		console.log("sending delete request to the backend");
		setPendingDelete(null);
	}, [pendingDelete]);

	// TODO: send log out backend request
	// sigOut / Log out
	// need to send back userID as well
	const signOut = async () => {
		try {
			const result = await authClient.signOut();

			if (result.error) {
				return console.error(
					"Log out failed:",
					JSON.stringify(result, null, 2),
				);
			}
			queryClient.removeQueries({
				queryKey: [
					queryKeys.foods,
					queryKeys.feedingLogs,
					queryKeys.catProfile,
					user?.id,
				],
			});
			console.log("Log out:", JSON.stringify(result, null, 2));
			router.replace("/settings/signIn");
		} catch (err) {
			console.error(err);
		}
	};

	return (
		// keyboardVerticalOffset={100} works but white
		// keyboard offsetting isn't working
		// might need app rebuild
		<KeyboardAvoidingView
			style={{ flex: 1, backgroundColor: colors.background }}
			behavior={"padding"}
			keyboardVerticalOffset={100}
		>
			<ScrollView
				contentContainerStyle={styles.container}
				keyboardShouldPersistTaps="handled"
			>
				<Text style={styles.title}>Profile</Text>

				<View style={styles.card}>
					{accountOptions.map((item, index) => (
						<View key={item.name}>
							<Text style={styles.label}>{item.label}</Text>
							<View
								style={
									editingField === item.name
										? styles.editingContainer
										: styles.row
								}
							>
								{editingField === item.name ? (
									<>
										<FormInput
											name={item.name}
											fieldContainerStyle={
												styles.fieldContainer
											}
											inputStyle={styles.input}
											placeholder={`Enter ${item.label}`}
											keyboardType={
												item.name === "email"
													? "email-address"
													: "default"
											}
											secureTextEntry={
												item.name === "password"
											}
											control={control}
										/>
										<View style={styles.editActions}>
											<Button
												style={[
													styles.actionButton,
													styles.cancelButton,
												]}
												accessibilityRole="button"
												accessibilityLabel={`Cancel ${item.label}`}
												onPress={() => {
													resetField(item.name, {
														defaultValue:
															item.name ===
															"password"
																? ""
																: user![
																		item
																			.name
																	],
													});
													setEditingField(null);
												}}
											>
												<Text style={styles.editText}>
													Cancel
												</Text>
											</Button>

											<Button
												style={[
													styles.actionButton,
													styles.saveButton,
												]}
												accessibilityRole="button"
												accessibilityLabel={`Save ${item.label}`}
												onPress={() => saveField(item)}
											>
												<Text style={styles.saveText}>
													Save
												</Text>
											</Button>
										</View>
									</>
								) : (
									<>
										<View style={styles.fieldContainer}>
											<Text style={styles.text}>
												{item.text}
											</Text>
										</View>

										<Button
											style={styles.editButton}
											accessibilityRole="button"
											accessibilityLabel={`Edit ${item.label}`}
											onPress={() => {
												setEditingField(item.name);
											}}
										>
											<Text style={styles.editText}>
												Edit
											</Text>
										</Button>
									</>
								)}
							</View>
							{index < accountOptions.length - 1 && (
								<View style={styles.divider} />
							)}
						</View>
					))}
				</View>

				{/* Log out and Delete Account buttons */}
				<Text style={styles.title}>Security</Text>
				<View style={styles.securityContainer}>
					{/* Log out */}
					<Button
						style={[styles.securityButton, styles.logOutButton]}
						onPress={() => signOut()}
					>
						<Text style={styles.logOutText}>Log out</Text>
					</Button>

					{/* Divider */}
					<View style={styles.divider} />

					{/* Delete  */}
					<Button
						style={[
							styles.securityButton,
							styles.deleteAccountButton,
						]}
						onPress={() => requestDelete("userId")}
					>
						<Text style={styles.deleteText}>Delete Account</Text>
					</Button>
					<ConfirmDeleteModal
						visible={pendingDelete !== null}
						onConfirm={confirmDelete}
						onDismiss={dismissDelete}
						modalText="Are you sure you want to permanently delete your Account?"
					/>
				</View>
			</ScrollView>
		</KeyboardAvoidingView>
	);
}

const styles = StyleSheet.create({
	container: {
		flexGrow: 1,
		alignItems: "flex-start",
		backgroundColor: colors.background,
		paddingHorizontal: spacing.lg,
		paddingVertical: spacing.huge,
	},

	fieldContainer: {
		flex: 1,
		width: undefined,
		marginBottom: spacing.none,
	},

	card: {
		backgroundColor: colors.cardBackground,
		width: "100%",
		borderRadius: radius.lg,
		paddingHorizontal: spacing.lg,
		paddingVertical: spacing.sm,
	},

	title: {
		fontSize: typography.title,
		color: colors.text,
		marginTop: spacing.xl,
		marginBottom: spacing.lg,
	},

	row: {
		flexDirection: "row",
		alignItems: "center",
		minHeight: 56,
		gap: spacing.sm,
	},

	input: {
		fontSize: typography.body,
		paddingVertical: spacing.sm,
	},

	label: {
		fontSize: typography.bodyLarge,
		color: colors.text,
		fontWeight: "bold",
		marginTop: spacing.lg,
	},

	text: {
		fontSize: typography.bodyLarge,
		fontWeight: "300",
		color: colors.text,
	},

	divider: {
		height: StyleSheet.hairlineWidth,
		backgroundColor: colors.cardForeGround,
		marginTop: spacing.xxs,
		width: "100%",
	},

	editingContainer: {
		width: "100%",
		paddingVertical: spacing.sm,
	},

	editActions: {
		flexDirection: "row",
		justifyContent: "flex-end",
		alignItems: "center",
		gap: spacing.md,
		marginTop: spacing.md,
	},

	editButton: {
		alignItems: "center",
		justifyContent: "center",
		minWidth: 44,
		paddingVertical: spacing.md,
		paddingHorizontal: spacing.lg,
		borderRadius: radius.xl,
		backgroundColor: colors.cardForeGround,
		marginTop: spacing.none,
	},

	editText: {
		fontSize: typography.body,
		color: colors.text,
	},

	actionButton: {
		minWidth: 96,
		minHeight: 44,
		paddingHorizontal: spacing.lg,
		paddingVertical: spacing.sm,
		borderRadius: radius.md,
		alignItems: "center",
		justifyContent: "center",
	},

	cancelButton: {
		backgroundColor: "transparent",
		borderWidth: 1,
		borderColor: colors.textSecondary,
	},

	saveButton: {
		alignItems: "center",
		justifyContent: "center",
		paddingVertical: spacing.sm,
		paddingHorizontal: spacing.lg,
		borderRadius: radius.xl,
		backgroundColor: colors.text,
		marginTop: spacing.none,
	},

	cancelButtonText: {
		color: colors.text,
		fontSize: typography.body,
		fontWeight: "600",
	},

	saveText: {
		color: colors.background,
		fontSize: typography.body,
		fontWeight: "600",
	},

	securityContainer: {
		backgroundColor: colors.cardBackground,
		width: "100%",
		justifyContent: "center",
		alignItems: "center",
		borderRadius: radius.lg,
		padding: spacing.md,
		gap: spacing.sm,
	},

	securityButton: {
		paddingVertical: spacing.lg,
		paddingHorizontal: spacing.lg,
		borderRadius: radius.xl,
		minWidth: 150,
	},

	deleteAccountButton: {
		backgroundColor: colors.alert,
	},

	deleteText: {
		fontSize: typography.body,
		fontWeight: "bold",
		color: colors.text,
	},

	logOutButton: {
		backgroundColor: colors.text,
	},

	logOutText: {
		fontSize: typography.body,
		fontWeight: "bold",
		color: colors.background,
	},
});
