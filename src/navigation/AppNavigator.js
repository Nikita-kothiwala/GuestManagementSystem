
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from '../screens/LoginScreen';
import GuardDashboard from '../screens/GuardDashboard';
import ResidentDashboard from '../screens/ResidentDashboard';
import OnBoardingScreen from "../screens/OnBoardingScreen"

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Onboarding"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen
          name="Onboarding"
          component={OnBoardingScreen}
        />

        <Stack.Screen
          name="Login"
          component={LoginScreen}
        />

        <Stack.Screen
          name="GuardDashboard"
          component={GuardDashboard}
        />

        <Stack.Screen
          name="ResidentDashboard"
          component={ResidentDashboard}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
