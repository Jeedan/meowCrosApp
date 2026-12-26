import { FontProvider } from "@/context/FontContext";
import { colors } from "@/styles/global";
import { navigationTheme } from "@/styles/navigationTheme";
import { ThemeProvider } from "@react-navigation/native";
import { SplashScreen, Stack } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Toast from "react-native-toast-message";
import { ApiError } from "@/utils/errors/ApiError";
import { authClient } from "@/lib/auth-client";

SplashScreen.preventAutoHideAsync();

// Create a client for tanstack query
// keep outside of component in case of accidental recreation of the client
// causing to rerenders
// this way the same client survives re-renders
// we check if the error is 401 or 403 to not retry unauthorized requests.
const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			retry: (failureCount, error) => {
				if (
					error instanceof ApiError &&
					[401, 403].includes(error.statusCode)
				) {
					return false;
				}

				return failureCount < 3;
			},
		},
	},
});

export default function RootLayout() {
	const [fontReady, setFontReady] = useState(false);
	// SQLite loading code
	// const [dataReady, setDataReady] = useState(false);
	//const { success, error } = useMigrations(db, migrations);

	const handleFontReady = useCallback(() => {
		setFontReady(true);
	}, []);

	const { data: session, isPending } = authClient.useSession();

	useEffect(() => {
		if (fontReady || isPending) {
			void SplashScreen.hide();
		console.log("ispending status: ", isPending);
		}
		console.log("ispending status: ", isPending);
	}, [fontReady, isPending]);

	return (
		<GestureHandlerRootView style={{ flex: 1 }}>
			<FontProvider onFontReady={handleFontReady}>
				<ThemeProvider value={navigationTheme}>
					<KeyboardProvider>
						<QueryClientProvider client={queryClient}>
							<Stack>
								<Stack.Screen
									name="index"
									options={{
										animation: "none",
										headerShown: false,
										contentStyle: {
											backgroundColor: colors.background,
										},
									}}
								/>

								<Stack.Screen
									name="(auth)"
									options={{ headerShown: false }}
								/>

								<Stack.Protected guard={!!session?.session}>
									<Stack.Screen
										name="(app)"
										options={{
											headerShown: false,
											contentStyle: {
												backgroundColor:
													colors.background,
											},
										}}
									/>
								</Stack.Protected>
							</Stack>
							<Toast />
						</QueryClientProvider>
					</KeyboardProvider>
				</ThemeProvider>
			</FontProvider>
		</GestureHandlerRootView>
	);
}
