import React from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AlertTriangle, BookOpen, Compass, Settings } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { GuidesScreen } from '../screens/GuidesScreen';
import { OrientationScreen } from '../screens/OrientationScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { SOSScreen } from '../screens/SOSScreen';
import { useTheme } from '../theme/ThemeContext';

export type RootTabParamList = {
  Orientation: undefined;
  SOS: undefined;
  Guides: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

export const RootNavigator: React.FC = () => {
  const { t } = useTranslation();
  const { colors } = useTheme();

  const navTheme = {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      primary: colors.primaryBright,
    },
  };

  return (
    <>
      <StatusBar barStyle={colors.statusBarStyle} />
      <NavigationContainer theme={navTheme}>
        <Tab.Navigator
          screenOptions={{
            headerShown: false,
            tabBarStyle: {
              backgroundColor: colors.surface,
              borderTopColor: colors.border,
              borderTopWidth: 1,
              height: 64,
              paddingBottom: 8,
              paddingTop: 6,
            },
            tabBarActiveTintColor: colors.primaryBright,
            tabBarInactiveTintColor: colors.textMuted,
            tabBarLabelStyle: {
              fontSize: 11,
              fontWeight: '600',
            },
          }}
        >
          <Tab.Screen
            name="Orientation"
            component={OrientationScreen}
            options={{
              tabBarLabel: t('tabs.orientation'),
              tabBarIcon: ({ color, size }) => (
                <Compass size={size} color={color} />
              ),
            }}
          />
          <Tab.Screen
            name="SOS"
            component={SOSScreen}
            options={{
              tabBarLabel: t('tabs.sos'),
              tabBarActiveTintColor: colors.sosBright,
              tabBarIcon: ({ color, size }) => (
                <AlertTriangle size={size} color={color} />
              ),
            }}
          />
          <Tab.Screen
            name="Guides"
            component={GuidesScreen}
            options={{
              tabBarLabel: t('tabs.guides'),
              tabBarIcon: ({ color, size }) => (
                <BookOpen size={size} color={color} />
              ),
            }}
          />
          <Tab.Screen
            name="Settings"
            component={SettingsScreen}
            options={{
              tabBarLabel: t('tabs.settings'),
              tabBarIcon: ({ color, size }) => (
                <Settings size={size} color={color} />
              ),
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </>
  );
};
