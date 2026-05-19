// App.js — Main entry point, sets up navigation and context
import { registerRootComponent } from 'expo';

registerRootComponent(App);

import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { AppProvider, useApp } from './src/context/AppContext';
import { View, ActivityIndicator } from 'react-native';
import { Colors } from './src/components/Theme';

// Import all screens
import SplashScreen from './src/screens/SplashScreen';
import AuthScreen from './src/screens/AuthScreen';
import HomeScreen from './src/screens/HomeScreen';
import AffectedAreaScreen from './src/screens/AffectedAreaScreen';
import BookBathroomScreen from './src/screens/BookBathroomScreen';
import RentBathroomScreen from './src/screens/RentBathroomScreen';
import AboutUsScreen, {ProfileScreen} from './src/screens/AboutUsScreen';

const Stack = createStackNavigator();

function AppNavigator() {
  const { isLoading } = useApp();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Auth" component={AuthScreen} />
      <Stack.Screen name="Main" component={HomeScreen} />

      {/*Feature Screens*/}
      <Stack.Screen name="RentBathroom" component={RentBathroomScreen} />
      <Stack.Screen name="BookBathroom" component={BookBathroomScreen} />
      <Stack.Screen name="AffectedArea" component={AffectedAreaScreen} />
      <Stack.Screen name="AboutUs" component={AboutUsScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
    
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AppProvider>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </AppProvider>
  );
}