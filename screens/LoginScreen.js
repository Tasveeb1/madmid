import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Fill all fields');
      return;
    }

    try {
      const data = await AsyncStorage.getItem('users');
      const users = data ? JSON.parse(data) : [];

      const userIndex = users.findIndex(
        u => u.email === email && u.password === password
      );

      if (userIndex !== -1) {
        let user = users[userIndex];

        // ── Restore profile picture if saved separately ──
        const savedUri = await AsyncStorage.getItem(
          'savedProfileUri_' + (user.email || user.username)
        );
        if (savedUri) {
          user.profileUri = savedUri;
        }

        // ── Load latest updated data from currentUser if same email ──
        // (in case user edited profile before logout)
        const currentRaw = await AsyncStorage.getItem('lastSavedUser_' + user.email);
        if (currentRaw) {
          const lastSaved = JSON.parse(currentRaw);
          // Merge: keep password from users array, rest from lastSaved
          user = { ...user, ...lastSaved, password: user.password };
        }

        // Save as currentUser
        await AsyncStorage.setItem('currentUser', JSON.stringify(user));

        // Also update users array with latest data
        users[userIndex] = user;
        await AsyncStorage.setItem('users', JSON.stringify(users));

        navigation.replace('Home');
      } else {
        Alert.alert('Error', 'Incorrect email or password');
      }
    } catch (error) {
      Alert.alert('Error', 'Login failed');
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#1e3c72' }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.container}>

        {/* HEADER */}
        <Text style={styles.heading}>Student Portal</Text>
        <Text style={styles.sub}>Manage your academic journey</Text>

        {/* CARD */}
        <View style={styles.card}>
          <Text style={styles.title}>Welcome Back</Text>

          <TextInput
            placeholder="Email Address"
            placeholderTextColor="#999"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
          />

          <TextInput
            placeholder="Password"
            placeholderTextColor="#999"
            secureTextEntry
            style={styles.input}
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity style={styles.loginBtn} onPress={handleLogin}>
            <Text style={styles.btnText}>Login</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.signupBtn}
            onPress={() => navigation.navigate('Signup')}
          >
            <Text style={styles.signupText}>Sign Up</Text>
          </TouchableOpacity>

          <Text style={styles.forgot}>Forgot Password?</Text>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  heading: {
    fontSize: 26,
    color: 'white',
    fontWeight: 'bold',
  },
  sub: {
    color: 'white',
    marginBottom: 20,
  },
  card: {
    width: '100%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 20,
    elevation: 5,
  },
  title: {
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 15,
    fontWeight: 'bold',
  },
  input: {
    backgroundColor: '#f1f2f6',
    padding: 12,
    borderRadius: 10,
    marginVertical: 8,
  },
  loginBtn: {
    backgroundColor: '#6c5ce7',
    padding: 14,
    borderRadius: 10,
    marginTop: 10,
    alignItems: 'center',
  },
  btnText: {
    color: 'white',
    fontWeight: 'bold',
  },
  signupBtn: {
    borderWidth: 1,
    borderColor: '#6c5ce7',
    padding: 14,
    borderRadius: 10,
    marginTop: 10,
    alignItems: 'center',
  },
  signupText: {
    color: '#6c5ce7',
    fontWeight: 'bold',
  },
  forgot: {
    textAlign: 'center',
    marginTop: 10,
    color: '#6c5ce7',
  },
});