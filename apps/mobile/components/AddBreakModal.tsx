import { useState } from "react";
import {
    View,
    Text,
    Modal,
    TextInput,
    Pressable,
    ScrollView,
} from "react-native";
import { MotiView, AnimatePresence } from "moti";
import { MotiPressable } from "moti/interactions";
import * as Haptics from "expo-haptics";
import { X, Plus, Check } from "lucide-react-native";
import { DEFAULT_REASONS, FRUSTRATION_LEVELS } from "@quante-ieri/shared";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/auth-context";

interface AddBreakModalProps {
    visible: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export function AddBreakModal({
    visible,
    onClose,
    onSuccess,
}: AddBreakModalProps) {
    const { user } = useAuth();
    const [selectedReason, setSelectedReason] = useState<number | null>(null);
    const [frustrationLevel, setFrustrationLevel] = useState(3);
    const [notes, setNotes] = useState("");
    const [loading, setLoading] = useState(false);

    const handleReasonSelect = (index: number) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setSelectedReason(index);
    };

    const handleFrustrationSelect = (level: number) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setFrustrationLevel(level);
    };

    const handleSubmit = async () => {
        if (!user || selectedReason === null) return;

        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setLoading(true);

        try {
            const reason = DEFAULT_REASONS[selectedReason];
            const { error } = await supabase.from("break_logs").insert({
                user_id: user.id,
                custom_reason: reason.label,
                frustration_level: frustrationLevel,
                notes: notes || null,
            });

            if (error) throw error;

            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

            // Reset form
            setSelectedReason(null);
            setFrustrationLevel(3);
            setNotes("");
            onSuccess();
        } catch (err) {
            console.error(err);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        if (!loading) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onClose();
        }
    };

    return (
        <Modal
            visible={visible}
            animationType="none"
            transparent
            onRequestClose={handleClose}
        >
            <AnimatePresence>
                {visible && (
                    <>
                        {/* Backdrop */}
                        <MotiView
                            from={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/50"
                        >
                            <Pressable className="flex-1" onPress={handleClose} />
                        </MotiView>

                        {/* Modal Content */}
                        <MotiView
                            from={{ opacity: 0, scale: 0.9, translateY: 50 }}
                            animate={{ opacity: 1, scale: 1, translateY: 0 }}
                            exit={{ opacity: 0, scale: 0.9, translateY: 50 }}
                            transition={{ type: "spring", damping: 20, stiffness: 300 }}
                            className="absolute bottom-0 left-0 right-0 bg-surface rounded-t-3xl max-h-[85%]"
                            style={{
                                shadowColor: "#000",
                                shadowOffset: { width: 0, height: -8 },
                                shadowOpacity: 0.15,
                                shadowRadius: 24,
                                elevation: 16,
                            }}
                        >
                            <ScrollView
                                contentContainerStyle={{ padding: 24 }}
                                showsVerticalScrollIndicator={false}
                            >
                                {/* Handle */}
                                <View className="items-center mb-4">
                                    <View className="w-10 h-1 rounded-full bg-border" />
                                </View>

                                {/* Header */}
                                <View className="flex-row items-center justify-between mb-6">
                                    <MotiView
                                        from={{ opacity: 0, translateX: -20 }}
                                        animate={{ opacity: 1, translateX: 0 }}
                                        transition={{ delay: 100 }}
                                    >
                                        <Text className="text-2xl font-bold text-text-primary">
                                            Dannazione! 😤
                                        </Text>
                                        <Text className="text-text-secondary mt-1">
                                            Di nuovo la punta... che è successo?
                                        </Text>
                                    </MotiView>

                                    <MotiPressable
                                        onPress={handleClose}
                                        animate={({ pressed }) => ({
                                            scale: pressed ? 0.9 : 1,
                                            rotate: pressed ? "90deg" : "0deg",
                                        })}
                                        transition={{ type: "spring", damping: 15 }}
                                        className="p-2 rounded-full bg-border-light"
                                    >
                                        <X size={24} color="#636E72" />
                                    </MotiPressable>
                                </View>

                                {/* Reason Selection */}
                                <Text className="font-semibold text-text-primary mb-3">
                                    Motivo
                                </Text>
                                <View className="flex-row flex-wrap gap-2 mb-6">
                                    {DEFAULT_REASONS.map((reason, index) => (
                                        <MotiPressable
                                            key={reason.label}
                                            onPress={() => handleReasonSelect(index)}
                                            animate={{
                                                scale: selectedReason === index ? 1.05 : 1,
                                                backgroundColor:
                                                    selectedReason === index ? "#FF6B6B" : "#F0F3F4",
                                            }}
                                            transition={{ type: "spring", damping: 15 }}
                                            className="flex-row items-center gap-2 px-4 py-3 rounded-full"
                                        >
                                            <Text className="text-lg">{reason.emoji}</Text>
                                            <Text
                                                className={`font-medium ${selectedReason === index
                                                        ? "text-white"
                                                        : "text-text-secondary"
                                                    }`}
                                            >
                                                {reason.label}
                                            </Text>
                                        </MotiPressable>
                                    ))}
                                </View>

                                {/* Frustration Level */}
                                <Text className="font-semibold text-text-primary mb-3">
                                    Livello di frustrazione
                                </Text>
                                <View className="flex-row justify-between mb-6">
                                    {FRUSTRATION_LEVELS.map((level) => (
                                        <MotiPressable
                                            key={level.value}
                                            onPress={() => handleFrustrationSelect(level.value)}
                                            animate={{
                                                scale: frustrationLevel === level.value ? 1.15 : 1,
                                                backgroundColor:
                                                    frustrationLevel === level.value
                                                        ? "#FF6B6B"
                                                        : "#F0F3F4",
                                            }}
                                            transition={{ type: "spring", damping: 12, stiffness: 200 }}
                                            className="items-center p-3 rounded-2xl"
                                            style={{ width: 60 }}
                                        >
                                            <Text className="text-2xl mb-1">{level.emoji}</Text>
                                            <Text
                                                className={`text-xs font-medium ${frustrationLevel === level.value
                                                        ? "text-white"
                                                        : "text-text-secondary"
                                                    }`}
                                            >
                                                {level.label}
                                            </Text>
                                        </MotiPressable>
                                    ))}
                                </View>

                                {/* Notes */}
                                <Text className="font-semibold text-text-primary mb-2">
                                    Note (opzionale)
                                </Text>
                                <TextInput
                                    className="bg-background border-2 border-border rounded-2xl p-4 text-text-primary min-h-[100px] mb-6"
                                    placeholder="Cosa stavi facendo? Racconta..."
                                    placeholderTextColor="#B2BEC3"
                                    value={notes}
                                    onChangeText={setNotes}
                                    multiline
                                    textAlignVertical="top"
                                />

                                {/* Actions */}
                                <View className="flex-row gap-3">
                                    <MotiPressable
                                        onPress={handleClose}
                                        animate={({ pressed }) => ({
                                            scale: pressed ? 0.97 : 1,
                                        })}
                                        transition={{ type: "spring", damping: 15 }}
                                        className="flex-1 py-4 rounded-2xl bg-border-light items-center"
                                    >
                                        <Text className="font-semibold text-text-secondary">
                                            Annulla
                                        </Text>
                                    </MotiPressable>

                                    <MotiPressable
                                        onPress={handleSubmit}
                                        animate={({ pressed }) => ({
                                            scale: pressed ? 0.97 : 1,
                                        })}
                                        transition={{ type: "spring", damping: 15 }}
                                        disabled={loading || selectedReason === null}
                                        className="flex-1 flex-row py-4 rounded-2xl items-center justify-center gap-2"
                                        style={{
                                            backgroundColor:
                                                loading || selectedReason === null
                                                    ? "#FFB0B0"
                                                    : "#FF6B6B",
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
                                                <Check size={20} color="white" />
                                                <Text className="font-semibold text-white">
                                                    Registra
                                                </Text>
                                            </>
                                        )}
                                    </MotiPressable>
                                </View>
                            </ScrollView>
                        </MotiView>
                    </>
                )}
            </AnimatePresence>
        </Modal>
    );
}
