import { View, Text, ScrollView, Alert } from "react-native";
import { MotiView, MotiText } from "moti";
import { MotiPressable } from "moti/interactions";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { LogOut, Settings, Download, Trash2, User, ChevronRight } from "lucide-react-native";
import { useAuth } from "../../lib/auth-context";

interface MenuItemProps {
    icon: React.ElementType;
    iconColor: string;
    iconBg: string;
    title: string;
    subtitle: string;
    onPress?: () => void;
    danger?: boolean;
    delay?: number;
}

function MenuItem({
    icon: Icon,
    iconColor,
    iconBg,
    title,
    subtitle,
    onPress,
    danger,
    delay = 0,
}: MenuItemProps) {
    return (
        <MotiPressable
            onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onPress?.();
            }}
            animate={({ pressed }) => ({
                scale: pressed ? 0.98 : 1,
                translateX: pressed ? 4 : 0,
            })}
            transition={{ type: "spring", damping: 15 }}
        >
            <MotiView
                from={{ opacity: 0, translateX: -20 }}
                animate={{ opacity: 1, translateX: 0 }}
                transition={{ type: "spring", damping: 15, delay }}
                className={`flex-row items-center p-4 bg-surface rounded-2xl ${danger ? "border-2 border-danger/20" : ""
                    }`}
                style={{
                    shadowColor: danger ? "#FF7675" : "#000",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.08,
                    shadowRadius: 8,
                    elevation: 2,
                }}
            >
                <View
                    className="p-3 rounded-xl mr-4"
                    style={{ backgroundColor: iconBg }}
                >
                    <Icon size={20} color={iconColor} />
                </View>
                <View className="flex-1">
                    <Text
                        className={`font-medium ${danger ? "text-danger" : "text-text-primary"
                            }`}
                    >
                        {title}
                    </Text>
                    <Text className="text-sm text-text-secondary">{subtitle}</Text>
                </View>
                <ChevronRight size={20} color="#B2BEC3" />
            </MotiView>
        </MotiPressable>
    );
}

export default function ProfileScreen() {
    const { user, signOut } = useAuth();

    const handleSignOut = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        Alert.alert(
            "Esci",
            "Sei sicuro di voler uscire?",
            [
                { text: "Annulla", style: "cancel" },
                {
                    text: "Esci",
                    style: "destructive",
                    onPress: async () => {
                        await signOut();
                        router.replace("/auth");
                    },
                },
            ]
        );
    };

    const username = user?.user_metadata?.username || user?.email?.split("@")[0] || "Utente";

    return (
        <View className="flex-1 bg-background">
            <ScrollView
                contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
                showsVerticalScrollIndicator={false}
            >
                {/* Profile Card */}
                <MotiView
                    from={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", damping: 15 }}
                    className="bg-surface rounded-3xl p-6 items-center mb-6"
                    style={{
                        shadowColor: "#000",
                        shadowOffset: { width: 0, height: 8 },
                        shadowOpacity: 0.12,
                        shadowRadius: 24,
                        elevation: 8,
                    }}
                >
                    {/* Avatar with gradient */}
                    <MotiView
                        from={{ scale: 0, rotate: "-180deg" }}
                        animate={{ scale: 1, rotate: "0deg" }}
                        transition={{ type: "spring", damping: 12, stiffness: 100, delay: 100 }}
                        className="w-24 h-24 rounded-full items-center justify-center mb-4"
                        style={{
                            backgroundColor: "#FF6B6B",
                            shadowColor: "#FF6B6B",
                            shadowOffset: { width: 0, height: 4 },
                            shadowOpacity: 0.3,
                            shadowRadius: 12,
                            elevation: 6,
                        }}
                    >
                        <User size={48} color="white" />
                    </MotiView>

                    <MotiText
                        from={{ opacity: 0, translateY: 10 }}
                        animate={{ opacity: 1, translateY: 0 }}
                        transition={{ delay: 200 }}
                        className="text-xl font-bold text-text-primary"
                    >
                        {username}
                    </MotiText>
                    <MotiText
                        from={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 300 }}
                        className="text-text-secondary mt-1"
                    >
                        {user?.email}
                    </MotiText>
                </MotiView>

                {/* Menu Items */}
                <View className="gap-3 mb-6">
                    <MenuItem
                        icon={Settings}
                        iconColor="#FF6B6B"
                        iconBg="#FFE5E5"
                        title="Gestisci motivi"
                        subtitle="Aggiungi o modifica i tuoi motivi"
                        delay={100}
                    />
                    <MenuItem
                        icon={Download}
                        iconColor="#4ECDC4"
                        iconBg="#E5F9F7"
                        title="Esporta dati"
                        subtitle="Scarica i tuoi dati in CSV"
                        delay={150}
                    />
                </View>

                {/* Danger Zone */}
                <MotiView
                    from={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 200 }}
                    className="mb-3"
                >
                    <Text className="text-sm text-text-secondary mb-2">
                        Zona pericolosa
                    </Text>
                </MotiView>

                <View className="gap-3 mb-8">
                    <MenuItem
                        icon={Trash2}
                        iconColor="#FF7675"
                        iconBg="#FFECEC"
                        title="Elimina account"
                        subtitle="Questa azione è irreversibile"
                        danger
                        delay={250}
                    />
                </View>

                {/* Logout Button */}
                <MotiPressable
                    onPress={handleSignOut}
                    animate={({ pressed }) => ({
                        scale: pressed ? 0.97 : 1,
                    })}
                    transition={{ type: "spring", damping: 15 }}
                >
                    <MotiView
                        from={{ opacity: 0, translateY: 20 }}
                        animate={{ opacity: 1, translateY: 0 }}
                        transition={{ delay: 300 }}
                        className="flex-row items-center justify-center gap-2 py-4 rounded-2xl bg-border-light"
                    >
                        <LogOut size={20} color="#FF7675" />
                        <Text className="font-semibold text-danger">Esci</Text>
                    </MotiView>
                </MotiPressable>

                {/* Footer */}
                <MotiView
                    from={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 400 }}
                    className="mt-8 items-center"
                >
                    <Text className="text-text-muted text-xs">
                        Quante Ieri? v1.0.0
                    </Text>
                    <Text className="text-text-muted text-xs mt-1">
                        Made with 😤 and ✏️
                    </Text>
                </MotiView>
            </ScrollView>
        </View>
    );
}
