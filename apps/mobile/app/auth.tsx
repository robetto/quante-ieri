import { useState } from "react";
import {
    View,
    Text,
    TextInput,
    Pressable,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert,
} from "react-native";
import { MotiView, MotiText, AnimatePresence } from "moti";
import { MotiPressable } from "moti/interactions";
import * as Haptics from "expo-haptics";
import * as WebBrowser from "expo-web-browser";
import { makeRedirectUri } from "expo-auth-session";
import { router } from "expo-router";
import { supabase } from "../lib/supabase";
import { Mail, Lock, User, LogIn, ArrowRight } from "lucide-react-native";

// Complete OAuth flow
WebBrowser.maybeCompleteAuthSession();

export default function AuthScreen() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [username, setUsername] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async () => {
        if (!email || !password) {
            setError("Inserisci email e password");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            return;
        }

        setLoading(true);
        setError(null);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

        try {
            if (isLogin) {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (error) throw error;
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                router.replace("/(tabs)");
            } else {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: { username },
                    },
                });
                if (error) throw error;
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                Alert.alert(
                    "Registrazione completata!",
                    "Controlla la tua email per confermare l'account."
                );
            }
        } catch (err: any) {
            setError(err.message || "Si è verificato un errore");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        } finally {
            setLoading(false);
        }
    };

    const handleDiscordLogin = async () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setLoading(true);
        setError(null);

        try {
            const redirectTo = makeRedirectUri({ scheme: "quanteieri" });

            const { data, error } = await supabase.auth.signInWithOAuth({
                provider: "discord",
                options: {
                    redirectTo,
                    skipBrowserRedirect: true,
                },
            });

            if (error) throw error;

            if (data.url) {
                const result = await WebBrowser.openAuthSessionAsync(
                    data.url,
                    redirectTo
                );

                if (result.type === "success") {
                    const url = result.url;
                    // Extract tokens from URL and set session
                    const params = new URL(url).hash.substring(1);
                    const urlParams = new URLSearchParams(params);
                    const accessToken = urlParams.get("access_token");
                    const refreshToken = urlParams.get("refresh_token");

                    if (accessToken && refreshToken) {
                        await supabase.auth.setSession({
                            access_token: accessToken,
                            refresh_token: refreshToken,
                        });
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                        router.replace("/(tabs)");
                    }
                }
            }
        } catch (err: any) {
            setError(err.message || "Si è verificato un errore");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            className="flex-1 bg-background"
        >
            <ScrollView
                contentContainerStyle={{ flexGrow: 1 }}
                keyboardShouldPersistTaps="handled"
            >
                <View className="flex-1 justify-center px-6 py-12">
                    {/* Logo with bounce animation */}
                    <MotiView
                        from={{ opacity: 0, scale: 0.5, translateY: -50 }}
                        animate={{ opacity: 1, scale: 1, translateY: 0 }}
                        transition={{
                            type: "spring",
                            damping: 15,
                            stiffness: 150,
                            delay: 100,
                        }}
                        className="items-center mb-10"
                    >
                        <Text className="text-4xl font-bold">
                            <Text className="text-primary">Quante</Text>{" "}
                            <Text className="text-secondary">Ieri</Text>
                            <Text className="text-primary">?</Text>
                        </Text>
                        <MotiText
                            from={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 300 }}
                            className="text-text-secondary text-center mt-2"
                        >
                            Mi si è rotta la punta... di nuovo! 😤✏️
                        </MotiText>
                    </MotiView>

                    {/* Auth Card */}
                    <MotiView
                        from={{ opacity: 0, translateY: 50 }}
                        animate={{ opacity: 1, translateY: 0 }}
                        transition={{
                            type: "spring",
                            damping: 20,
                            delay: 200,
                        }}
                        className="bg-surface rounded-3xl p-6 shadow-lg"
                    >
                        {/* Toggle Login/Register */}
                        <View className="flex-row bg-border-light rounded-2xl p-1 mb-6">
                            <MotiPressable
                                onPress={() => setIsLogin(true)}
                                animate={{
                                    backgroundColor: isLogin ? "#FFFFFF" : "transparent",
                                }}
                                transition={{ type: "timing", duration: 200 }}
                                className="flex-1 py-3 rounded-xl items-center"
                                style={{
                                    shadowColor: isLogin ? "#000" : "transparent",
                                    shadowOffset: { width: 0, height: 2 },
                                    shadowOpacity: isLogin ? 0.1 : 0,
                                    shadowRadius: 4,
                                    elevation: isLogin ? 2 : 0,
                                }}
                            >
                                <Text
                                    className={`font-semibold ${isLogin ? "text-primary" : "text-text-secondary"
                                        }`}
                                >
                                    Accedi
                                </Text>
                            </MotiPressable>

                            <MotiPressable
                                onPress={() => setIsLogin(false)}
                                animate={{
                                    backgroundColor: !isLogin ? "#FFFFFF" : "transparent",
                                }}
                                transition={{ type: "timing", duration: 200 }}
                                className="flex-1 py-3 rounded-xl items-center"
                                style={{
                                    shadowColor: !isLogin ? "#000" : "transparent",
                                    shadowOffset: { width: 0, height: 2 },
                                    shadowOpacity: !isLogin ? 0.1 : 0,
                                    shadowRadius: 4,
                                    elevation: !isLogin ? 2 : 0,
                                }}
                            >
                                <Text
                                    className={`font-semibold ${!isLogin ? "text-primary" : "text-text-secondary"
                                        }`}
                                >
                                    Registrati
                                </Text>
                            </MotiPressable>
                        </View>

                        {/* OAuth Buttons */}
                        <View className="gap-3 mb-6">
                            {/* Google - Disabled */}
                            <View
                                className="flex-row items-center justify-center gap-3 py-4 rounded-2xl border-2 border-border opacity-50"
                            >
                                <Text className="text-text-secondary font-medium">
                                    Google (Coming soon)
                                </Text>
                            </View>

                            {/* Discord */}
                            <MotiPressable
                                onPress={handleDiscordLogin}
                                animate={({ pressed }) => ({
                                    scale: pressed ? 0.97 : 1,
                                    opacity: pressed ? 0.9 : 1,
                                })}
                                transition={{ type: "spring", damping: 15 }}
                                disabled={loading}
                                className="flex-row items-center justify-center gap-3 py-4 rounded-2xl"
                                style={{ backgroundColor: "#5865F2" }}
                            >
                                <Text className="text-white font-semibold text-base">
                                    Continua con Discord
                                </Text>
                            </MotiPressable>
                        </View>

                        {/* Divider */}
                        <View className="flex-row items-center gap-4 mb-6">
                            <View className="flex-1 h-px bg-border" />
                            <Text className="text-text-muted text-sm">oppure</Text>
                            <View className="flex-1 h-px bg-border" />
                        </View>

                        {/* Form */}
                        <View className="gap-4">
                            {/* Username (only for register) */}
                            <AnimatePresence>
                                {!isLogin && (
                                    <MotiView
                                        from={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: "auto" }}
                                        exit={{ opacity: 0, height: 0 }}
                                        transition={{ type: "timing", duration: 200 }}
                                    >
                                        <Text className="text-sm font-medium text-text-primary mb-1">
                                            Username
                                        </Text>
                                        <View className="flex-row items-center bg-background rounded-2xl border-2 border-border px-4">
                                            <User size={18} color="#B2BEC3" />
                                            <TextInput
                                                className="flex-1 py-4 px-3 text-text-primary"
                                                placeholder="Il tuo username"
                                                placeholderTextColor="#B2BEC3"
                                                value={username}
                                                onChangeText={setUsername}
                                                autoCapitalize="none"
                                            />
                                        </View>
                                    </MotiView>
                                )}
                            </AnimatePresence>

                            {/* Email */}
                            <View>
                                <Text className="text-sm font-medium text-text-primary mb-1">
                                    Email
                                </Text>
                                <View className="flex-row items-center bg-background rounded-2xl border-2 border-border px-4">
                                    <Mail size={18} color="#B2BEC3" />
                                    <TextInput
                                        className="flex-1 py-4 px-3 text-text-primary"
                                        placeholder="la@tua.email"
                                        placeholderTextColor="#B2BEC3"
                                        value={email}
                                        onChangeText={setEmail}
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                        autoComplete="email"
                                    />
                                </View>
                            </View>

                            {/* Password */}
                            <View>
                                <Text className="text-sm font-medium text-text-primary mb-1">
                                    Password
                                </Text>
                                <View className="flex-row items-center bg-background rounded-2xl border-2 border-border px-4">
                                    <Lock size={18} color="#B2BEC3" />
                                    <TextInput
                                        className="flex-1 py-4 px-3 text-text-primary"
                                        placeholder="••••••••"
                                        placeholderTextColor="#B2BEC3"
                                        value={password}
                                        onChangeText={setPassword}
                                        secureTextEntry
                                        autoComplete="password"
                                    />
                                </View>
                            </View>

                            {/* Error */}
                            <AnimatePresence>
                                {error && (
                                    <MotiView
                                        from={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        className="bg-danger/10 p-3 rounded-xl"
                                    >
                                        <Text className="text-danger text-center text-sm">
                                            {error}
                                        </Text>
                                    </MotiView>
                                )}
                            </AnimatePresence>

                            {/* Submit Button */}
                            <MotiPressable
                                onPress={handleSubmit}
                                animate={({ pressed }) => ({
                                    scale: pressed ? 0.97 : 1,
                                })}
                                transition={{ type: "spring", damping: 15, stiffness: 300 }}
                                disabled={loading}
                                className="flex-row items-center justify-center gap-2 py-4 rounded-2xl mt-2"
                                style={{
                                    backgroundColor: loading ? "#FFB0B0" : "#FF6B6B",
                                    shadowColor: "#FF6B6B",
                                    shadowOffset: { width: 0, height: 4 },
                                    shadowOpacity: 0.3,
                                    shadowRadius: 8,
                                    elevation: 4,
                                }}
                            >
                                {loading ? (
                                    <MotiView
                                        from={{ rotate: "0deg" }}
                                        animate={{ rotate: "360deg" }}
                                        transition={{
                                            type: "timing",
                                            duration: 1000,
                                            loop: true,
                                        }}
                                        className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                                    />
                                ) : (
                                    <>
                                        <LogIn size={20} color="white" />
                                        <Text className="text-white font-semibold text-base">
                                            {isLogin ? "Accedi" : "Registrati"}
                                        </Text>
                                    </>
                                )}
                            </MotiPressable>
                        </View>
                    </MotiView>

                    {/* Footer */}
                    <MotiView
                        from={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 500 }}
                        className="mt-6"
                    >
                        <Text className="text-text-muted text-xs text-center">
                            Continuando, accetti i nostri Termini di Servizio e Privacy Policy
                        </Text>
                    </MotiView>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}
