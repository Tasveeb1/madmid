import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useContext } from 'react';

import { ThemeContext, ThemeProvider } from './context/ThemeContext';
import CourseDetailsScreen from './screens/CourseDetailsScreen';
import CoursesScreen from './screens/CoursesScreen';
import EditProfileScreen from './screens/EditProfileScreen';
import HomeScreen from './screens/HomeScreen';
import LoginScreen from './screens/LoginScreen';
import SettingsScreen from './screens/SettingsScreen';
import SignupScreen from './screens/SignupScreen';

const Stack = createNativeStackNavigator();

function MainApp() {
  const { isDark } = useContext(ThemeContext);

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: true,
          headerStyle: {
            backgroundColor: isDark ? '#121212' : '#6c5ce7',
          },
          headerTitleStyle: {
            color: '#fff',
          },
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }}/>
        <Stack.Screen name="Signup" component={SignupScreen} />
        <Stack.Screen name="Home" component={HomeScreen}  options={{ headerShown: false }}/>
        <Stack.Screen name="Courses" component={CoursesScreen} options={{ headerShown: false }}/>
        <Stack.Screen name="EditProfile" component={EditProfileScreen}  options={{ headerShown: false }}/>
        <Stack.Screen name="Settings" component={SettingsScreen}  options={{ headerShown: false }} />
        <Stack.Screen 
  name="CourseDetails" 
  component={CourseDetailsScreen} 
  options={{ headerShown: false }} 
/>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <MainApp />
    </ThemeProvider>
  );
}