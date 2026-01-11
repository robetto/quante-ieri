import { Tabs } from "expo-router";
import { View, Pressable } from "react-native";
import { MotiView } from "moti";
import { Calendar, BarChart3, User } from "lucide-react-native";
import * as Haptics from "expo-haptics";

interface TabIconProps {
    focused: boolean;
    Icon: React.ElementType;
}

function TabIcon({ focused, Icon }: TabIconProps) {
    return (
        <MotiView
            animate={{
                scale: focused ? 1.1 : 1,
                translateY: focused ? -4 : 0,
            }}
            transition={{
                type: "spring",
                damping: 15,
                stiffness: 200,
            }}
        >
            <Icon
                size={24}
                color={focused ? "#FF6B6B" : "#B2BEC3"}
                strokeWidth={focused ? 2.5 : 2}
            />
            {focused && (
                <MotiView
                    from={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", damping: 15 }}
                    className="absolute -bottom-2 left-1/2 -ml-1 w-2 h-2 rounded-full bg-primary"
                />
            )}
        </MotiView>
    );
}

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarShowLabel: true,
                tabBarActiveTintColor: "#FF6B6B",
                tabBarInactiveTintColor: "#B2BEC3",
                tabBarLabelStyle: {
                    fontFamily: "Nunito-SemiBold",
                    fontSize: 11,
                    marginTop: 4,
                },
                tabBarStyle: {
                    backgroundColor: "#FFFFFF",
                    borderTopWidth: 1,
                    borderTopColor: "#DFE6E9",
                    height: 80,
                    paddingTop: 12,
                    paddingBottom: 20,
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: -4 },
                    shadowOpacity: 0.1,
                    shadowRadius: 12,
                    elevation: 10,
                },
                tabBarButton: (props) => (
                    <Pressable
                        {...props}
                        onPressIn={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        }}
                    />
                ),
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: "Calendario",
                    tabBarIcon: ({ focused }) => (
                        <TabIcon focused={focused} Icon={Calendar} />
                    ),
                }}
            />
            <Tabs.Screen
                name="stats"
                options={{
                    title: "Statistiche",
                    tabBarIcon: ({ focused }) => (
                        <TabIcon focused={focused} Icon={BarChart3} />
                    ),
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: "Profilo",
                    tabBarIcon: ({ focused }) => (
                        <TabIcon focused={focused} Icon={User} />
                    ),
                }}
            />
        </Tabs>
    );
}
