import { useEffect, useState, useMemo } from "react";
import { View, Text, ScrollView } from "react-native";
import { MotiView, MotiText } from "moti";
import { MotiPressable } from "moti/interactions";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
    withDelay,
    interpolate,
} from "react-native-reanimated";
import { TrendingUp, Target, Frown, Flame } from "lucide-react-native";
import { isSameDay, startOfDay } from "@quante-ieri/shared";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../lib/auth-context";

interface StatCardProps {
    title: string;
    value: number;
    icon: React.ElementType;
    color: string;
    delay?: number;
}

function AnimatedNumber({ value, delay = 0 }: { value: number; delay?: number }) {
    const animatedValue = useSharedValue(0);
    const [displayValue, setDisplayValue] = useState(0);

    useEffect(() => {
        animatedValue.value = withDelay(
            delay,
            withSpring(value, {
                damping: 15,
                stiffness: 80,
            })
        );
    }, [value, delay]);

    useEffect(() => {
        const interval = setInterval(() => {
            const current = animatedValue.value;
            setDisplayValue(Math.round(current));
        }, 16);

        return () => clearInterval(interval);
    }, []);

    return (
        <Text className="font-stats text-4xl text-text-primary">{displayValue}</Text>
    );
}

function StatCard({ title, value, icon: Icon, color, delay = 0 }: StatCardProps) {
    const scale = useSharedValue(0);
    const translateY = useSharedValue(30);

    useEffect(() => {
        scale.value = withDelay(delay, withSpring(1, { damping: 15 }));
        translateY.value = withDelay(delay, withSpring(0, { damping: 15 }));
    }, [delay]);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }, { translateY: translateY.value }],
    }));

    return (
        <Animated.View
            style={[
                animatedStyle,
                {
                    backgroundColor: "#FFFFFF",
                    borderRadius: 20,
                    padding: 20,
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.1,
                    shadowRadius: 12,
                    elevation: 4,
                },
            ]}
        >
            <View className="flex-row items-center justify-between mb-3">
                <Text className="text-sm font-medium text-text-secondary">{title}</Text>
                <View
                    className="p-2 rounded-xl"
                    style={{ backgroundColor: `${color}20` }}
                >
                    <Icon size={20} color={color} />
                </View>
            </View>
            <AnimatedNumber value={value} delay={delay + 200} />
        </Animated.View>
    );
}

function BarChart({ data, delay = 0 }: { data: { label: string; value: number }[]; delay?: number }) {
    const maxValue = Math.max(...data.map((d) => d.value), 1);

    return (
        <MotiView
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "spring", damping: 15, delay }}
            className="bg-surface rounded-3xl p-5"
            style={{
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.1,
                shadowRadius: 12,
                elevation: 4,
            }}
        >
            <Text className="font-semibold text-text-primary mb-4">
                Ultimi 7 giorni
            </Text>
            <View className="flex-row items-end justify-between h-32">
                {data.map((item, index) => {
                    const height = (item.value / maxValue) * 100;

                    return (
                        <View key={item.label} className="items-center flex-1">
                            <MotiView
                                from={{ height: 0 }}
                                animate={{ height: `${Math.max(height, 10)}%` }}
                                transition={{
                                    type: "spring",
                                    damping: 12,
                                    delay: delay + 100 + index * 50,
                                }}
                                className="w-6 rounded-t-lg bg-primary/20 overflow-hidden"
                            >
                                <MotiView
                                    from={{ height: 0 }}
                                    animate={{ height: "100%" }}
                                    transition={{
                                        type: "spring",
                                        damping: 15,
                                        delay: delay + 200 + index * 50,
                                    }}
                                    className="bg-primary w-full"
                                />
                            </MotiView>
                            <Text className="text-xs text-text-muted mt-2">{item.label}</Text>
                        </View>
                    );
                })}
            </View>
        </MotiView>
    );
}

export default function StatsScreen() {
    const { user } = useAuth();
    const [logs, setLogs] = useState<any[]>([]);

    useEffect(() => {
        if (!user) return;

        const fetchLogs = async () => {
            const { data } = await supabase
                .from("break_logs")
                .select("*")
                .eq("user_id", user.id)
                .order("broken_at", { ascending: false });

            if (data) setLogs(data);
        };

        fetchLogs();
    }, [user]);

    const stats = useMemo(() => {
        const today = new Date();

        const todayCount = logs.filter((log) =>
            isSameDay(new Date(log.broken_at), today)
        ).length;

        const last7Days = Array.from({ length: 7 }, (_, i) => {
            const date = new Date(today);
            date.setDate(date.getDate() - (6 - i));
            return date;
        });

        const weekData = last7Days.map((date) => ({
            label: date.toLocaleDateString("it-IT", { weekday: "short" }),
            value: logs.filter((log) => isSameDay(new Date(log.broken_at), date)).length,
        }));

        const weekCount = weekData.reduce((sum, d) => sum + d.value, 0);

        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const monthCount = logs.filter(
            (log) => new Date(log.broken_at) >= startOfMonth
        ).length;

        return {
            today: todayCount,
            week: weekCount,
            month: monthCount,
            total: logs.length,
            weekData,
        };
    }, [logs]);

    return (
        <View className="flex-1 bg-background">
            <ScrollView
                contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <MotiView
                    from={{ opacity: 0, translateY: -20 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{ type: "spring", damping: 15 }}
                    className="mb-6"
                >
                    <Text className="text-2xl font-bold text-text-primary">
                        Le tue statistiche 📊
                    </Text>
                </MotiView>

                {/* Main Stat - Today */}
                <MotiView
                    from={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", damping: 15, delay: 100 }}
                    className="bg-gradient-to-br from-primary/10 to-secondary/10 bg-surface rounded-3xl p-6 mb-4 items-center"
                    style={{
                        shadowColor: "#FF6B6B",
                        shadowOffset: { width: 0, height: 8 },
                        shadowOpacity: 0.15,
                        shadowRadius: 24,
                        elevation: 8,
                    }}
                >
                    <Text className="text-text-secondary mb-2">Oggi</Text>
                    <View className="flex-row items-center gap-3">
                        <Text className="font-stats text-6xl text-primary">
                            <AnimatedNumber value={stats.today} delay={300} />
                        </Text>
                        <Text className="text-3xl">😤</Text>
                    </View>
                    <Text className="text-sm text-text-muted mt-2">
                        {stats.today === 0
                            ? "Nessuna punta rotta! 🎉"
                            : stats.today === 1
                                ? "punta rotta"
                                : "punte rotte"}
                    </Text>
                </MotiView>

                {/* Stats Grid */}
                <View className="flex-row gap-4 mb-4">
                    <View className="flex-1">
                        <StatCard
                            title="Questa settimana"
                            value={stats.week}
                            icon={TrendingUp}
                            color="#4ECDC4"
                            delay={200}
                        />
                    </View>
                    <View className="flex-1">
                        <StatCard
                            title="Questo mese"
                            value={stats.month}
                            icon={Target}
                            color="#FFE66D"
                            delay={250}
                        />
                    </View>
                </View>

                <View className="flex-row gap-4 mb-6">
                    <View className="flex-1">
                        <StatCard
                            title="Totale"
                            value={stats.total}
                            icon={Frown}
                            color="#FF6B6B"
                            delay={300}
                        />
                    </View>
                    <View className="flex-1">
                        <MotiView
                            from={{ opacity: 0, scale: 0, translateY: 30 }}
                            animate={{ opacity: 1, scale: 1, translateY: 0 }}
                            transition={{ type: "spring", damping: 15, delay: 350 }}
                            className="bg-surface rounded-3xl p-5 flex-row items-center gap-4"
                            style={{
                                shadowColor: "#000",
                                shadowOffset: { width: 0, height: 4 },
                                shadowOpacity: 0.1,
                                shadowRadius: 12,
                                elevation: 4,
                            }}
                        >
                            <View className="p-3 bg-orange-100 rounded-xl">
                                <Flame size={24} color="#F97316" />
                            </View>
                            <View>
                                <Text className="text-sm text-text-secondary">Streak</Text>
                                <Text className="font-stats text-2xl text-text-primary">
                                    0 🔥
                                </Text>
                            </View>
                        </MotiView>
                    </View>
                </View>

                {/* Weekly Chart */}
                <BarChart data={stats.weekData} delay={400} />
            </ScrollView>
        </View>
    );
}
