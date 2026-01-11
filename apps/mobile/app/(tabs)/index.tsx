import { useState, useMemo, useCallback, useEffect } from "react";
import {
    View,
    Text,
    ScrollView,
    Pressable,
    useWindowDimensions,
} from "react-native";
import { MotiView, MotiText, AnimatePresence } from "moti";
import { MotiPressable } from "moti/interactions";
import Animated, {
    useAnimatedStyle,
    useAnimatedSensor,
    SensorType,
    withSpring,
    interpolate,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react-native";
import { getDaysInMonth, isToday, isSameDay } from "@quante-ieri/shared";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../lib/auth-context";
import { AddBreakModal } from "../../components/AddBreakModal";

const WEEKDAYS = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];
const MONTHS = [
    "Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno",
    "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre",
];

interface BreakLog {
    id: string;
    broken_at: string;
}

export default function CalendarScreen() {
    const { width } = useWindowDimensions();
    const { user } = useAuth();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [logs, setLogs] = useState<BreakLog[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDay, setSelectedDay] = useState<Date | null>(null);

    // 3D Tilt using device sensors
    const sensor = useAnimatedSensor(SensorType.ROTATION, {
        interval: 16, // 60fps
    });

    const tiltStyle = useAnimatedStyle(() => {
        const { pitch, roll } = sensor.sensor.value;

        return {
            transform: [
                { perspective: 1000 },
                {
                    rotateX: withSpring(`${interpolate(pitch, [-0.5, 0.5], [8, -8])}deg`, {
                        damping: 15,
                        stiffness: 100,
                    }),
                },
                {
                    rotateY: withSpring(`${interpolate(roll, [-0.5, 0.5], [-8, 8])}deg`, {
                        damping: 15,
                        stiffness: 100,
                    }),
                },
            ],
        };
    });

    // Fetch logs
    useEffect(() => {
        if (!user) return;

        const fetchLogs = async () => {
            const { data } = await supabase
                .from("break_logs")
                .select("id, broken_at")
                .eq("user_id", user.id)
                .order("broken_at", { ascending: false });

            if (data) setLogs(data);
        };

        fetchLogs();
    }, [user]);

    // Calendar logic
    const days = useMemo(() => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const allDays = getDaysInMonth(year, month);

        const firstDayOfWeek = allDays[0].getDay();
        const offset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;

        const paddedDays: (Date | null)[] = Array(offset).fill(null);
        return [...paddedDays, ...allDays];
    }, [currentDate]);

    const logsPerDay = useMemo(() => {
        const counts: Record<string, number> = {};
        logs.forEach((log) => {
            const dateKey = new Date(log.broken_at).toDateString();
            counts[dateKey] = (counts[dateKey] || 0) + 1;
        });
        return counts;
    }, [logs]);

    const goToPreviousMonth = useCallback(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setCurrentDate(
            new Date(currentDate.getFullYear(), currentDate.getMonth() - 1)
        );
    }, [currentDate]);

    const goToNextMonth = useCallback(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setCurrentDate(
            new Date(currentDate.getFullYear(), currentDate.getMonth() + 1)
        );
    }, [currentDate]);

    const handleDayPress = useCallback((day: Date) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setSelectedDay(day);
        // TODO: Open day detail
    }, []);

    const handleAddPress = useCallback(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        setIsModalOpen(true);
    }, []);

    const cellWidth = (width - 48 - 6 * 4) / 7;

    return (
        <View className="flex-1 bg-background">
            <ScrollView
                contentContainerStyle={{ flexGrow: 1, padding: 16 }}
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <MotiView
                    from={{ opacity: 0, translateY: -20 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{ type: "spring", damping: 15, delay: 100 }}
                    className="items-center mb-4"
                >
                    <Text className="text-2xl font-bold">
                        <Text className="text-primary">Quante</Text>{" "}
                        <Text className="text-secondary">Ieri</Text>
                        <Text className="text-primary">?</Text>
                    </Text>
                </MotiView>

                {/* Calendar with 3D Tilt */}
                <Animated.View
                    style={[
                        tiltStyle,
                        {
                            backgroundColor: "#FFFFFF",
                            borderRadius: 24,
                            padding: 16,
                            shadowColor: "#000",
                            shadowOffset: { width: 0, height: 8 },
                            shadowOpacity: 0.15,
                            shadowRadius: 24,
                            elevation: 8,
                        },
                    ]}
                >
                    {/* Month Navigation */}
                    <View className="flex-row items-center justify-between mb-6">
                        <MotiPressable
                            onPress={goToPreviousMonth}
                            animate={({ pressed }) => ({
                                scale: pressed ? 0.9 : 1,
                                opacity: pressed ? 0.7 : 1,
                            })}
                            transition={{ type: "spring", damping: 15 }}
                            className="p-3 rounded-full bg-border-light"
                        >
                            <ChevronLeft size={24} color="#636E72" />
                        </MotiPressable>

                        <MotiView
                            key={`${currentDate.getMonth()}-${currentDate.getFullYear()}`}
                            from={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ type: "spring", damping: 15 }}
                            className="items-center"
                        >
                            <Text className="text-xl font-bold text-text-primary">
                                {MONTHS[currentDate.getMonth()]}
                            </Text>
                            <Text className="text-sm text-text-secondary">
                                {currentDate.getFullYear()}
                            </Text>
                        </MotiView>

                        <MotiPressable
                            onPress={goToNextMonth}
                            animate={({ pressed }) => ({
                                scale: pressed ? 0.9 : 1,
                                opacity: pressed ? 0.7 : 1,
                            })}
                            transition={{ type: "spring", damping: 15 }}
                            className="p-3 rounded-full bg-border-light"
                        >
                            <ChevronRight size={24} color="#636E72" />
                        </MotiPressable>
                    </View>

                    {/* Weekday Headers */}
                    <View className="flex-row mb-2">
                        {WEEKDAYS.map((day) => (
                            <View
                                key={day}
                                style={{ width: cellWidth }}
                                className="items-center py-2"
                            >
                                <Text className="text-xs font-semibold text-text-secondary">
                                    {day}
                                </Text>
                            </View>
                        ))}
                    </View>

                    {/* Days Grid */}
                    <View className="flex-row flex-wrap">
                        {days.map((day, index) => {
                            if (!day) {
                                return (
                                    <View
                                        key={`empty-${index}`}
                                        style={{ width: cellWidth, aspectRatio: 1 }}
                                    />
                                );
                            }

                            const dateKey = day.toDateString();
                            const count = logsPerDay[dateKey] || 0;
                            const today = isToday(day);

                            return (
                                <MotiPressable
                                    key={dateKey}
                                    onPress={() => handleDayPress(day)}
                                    animate={({ pressed }) => ({
                                        scale: pressed ? 0.85 : 1,
                                        translateY: pressed ? 0 : today ? -2 : 0,
                                    })}
                                    transition={{ type: "spring", damping: 15, stiffness: 300 }}
                                    style={{ width: cellWidth, aspectRatio: 1 }}
                                    className={`items-center justify-center rounded-2xl m-0.5 ${today ? "bg-primary" : ""
                                        }`}
                                >
                                    <Text
                                        className={`text-sm font-semibold ${today ? "text-white" : "text-text-primary"
                                            }`}
                                    >
                                        {day.getDate()}
                                    </Text>

                                    {/* Count Badge */}
                                    {count > 0 && (
                                        <MotiView
                                            from={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            transition={{ type: "spring", damping: 10, stiffness: 200 }}
                                            className={`absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full items-center justify-center ${today ? "bg-secondary" : "bg-primary"
                                                }`}
                                        >
                                            <Text
                                                className={`text-xs font-bold ${today ? "text-primary" : "text-white"
                                                    }`}
                                            >
                                                {count}
                                            </Text>
                                        </MotiView>
                                    )}
                                </MotiPressable>
                            );
                        })}
                    </View>
                </Animated.View>

                {/* Hint */}
                <MotiView
                    from={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 500 }}
                    className="items-center mt-6"
                >
                    <Text className="text-text-muted text-sm">
                        Tocca un giorno per vedere i dettagli
                    </Text>
                </MotiView>
            </ScrollView>

            {/* FAB */}
            <MotiPressable
                onPress={handleAddPress}
                animate={({ pressed }) => ({
                    scale: pressed ? 0.9 : 1,
                })}
                transition={{ type: "spring", damping: 10, stiffness: 300 }}
                className="absolute bottom-24 right-6 w-16 h-16 rounded-full bg-primary items-center justify-center"
                style={{
                    shadowColor: "#FF6B6B",
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.4,
                    shadowRadius: 12,
                    elevation: 8,
                }}
            >
                <MotiView
                    from={{ rotate: "0deg" }}
                    animate={{ rotate: "180deg" }}
                    transition={{
                        type: "timing",
                        duration: 4000,
                        loop: true,
                        repeatReverse: true,
                    }}
                >
                    <Plus size={32} color="white" strokeWidth={2.5} />
                </MotiView>
            </MotiPressable>

            {/* Add Break Modal */}
            <AddBreakModal
                visible={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={() => {
                    setIsModalOpen(false);
                    // Refetch logs
                }}
            />
        </View>
    );
}
