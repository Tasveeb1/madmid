import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useContext, useRef } from 'react';
import {
    Alert,
    Animated,
    ScrollView,
    StatusBar,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { ThemeContext } from '../context/ThemeContext';

export default function SettingsScreen({ navigation }) {
  const { isDark, toggleTheme } = useContext(ThemeContext);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(25)).current;

  Animated.parallel([
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }),
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 600,
      useNativeDriver: true,
    }),
  ]).start();

  // ✅ FIXED LOGOUT — pehle data save karo, phir remove karo
  const handleLogout = async () => {
    try {
      const raw = await AsyncStorage.getItem('currentUser');
      if (raw) {
        const user = JSON.parse(raw);

        // users[] array mein latest data save karo
        const usersRaw = await AsyncStorage.getItem('users');
        if (usersRaw) {
          const users = JSON.parse(usersRaw);
          const idx = users.findIndex(
            u => u.email === user.email || u.username === user.username
          );
          if (idx !== -1) {
            users[idx] = { ...users[idx], ...user };
            await AsyncStorage.setItem('users', JSON.stringify(users));
          }
        }

        // lastSavedUser_ bhi update karo
        await AsyncStorage.setItem(
          'lastSavedUser_' + (user.email || user.username),
          JSON.stringify(user)
        );
      }

      // Ab currentUser remove karo
      await AsyncStorage.removeItem('currentUser');

      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });

    } catch (error) {
      Alert.alert('Error', 'Logout failed');
    }
  };

  // ✅ FIXED RESET — sari related keys bhi delete karo
  const handleReset = async () => {
    Alert.alert(
      'Reset Data',
      'Are you sure? All profile data will be cleared.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Yes',
          style: 'destructive',
          onPress: async () => {
            try {
              const raw = await AsyncStorage.getItem('currentUser');
              const user = raw ? JSON.parse(raw) : {};

              // savedProfileUri_ aur lastSavedUser_ dono delete karo
              await AsyncStorage.multiRemove([
                'savedProfileUri_' + (user.email || user.username),
                'lastSavedUser_' + (user.email || user.username),
              ]);

              // users[] array mein bhi reset karo
              const usersRaw = await AsyncStorage.getItem('users');
              if (usersRaw) {
                const users = JSON.parse(usersRaw);
                const idx = users.findIndex(
                  u => u.email === user.email || u.username === user.username
                );
                if (idx !== -1) {
                  users[idx] = {
                    username: users[idx].username,
                    email: users[idx].email,
                    password: users[idx].password,
                    phone: '',
                    sapId: '',
                    semester: '',
                    gpa: '',
                    cgpa: '',
                    profileUri: null,
                  };
                  await AsyncStorage.setItem('users', JSON.stringify(users));
                }
              }

              // currentUser reset karo — sirf login info rakhho
              const resetUser = {
                username: user.username || '',
                email: user.email || '',
                password: user.password || '',
                phone: '',
                sapId: '',
                semester: '',
                gpa: '',
                cgpa: '',
                profileUri: null,
              };
              await AsyncStorage.setItem('currentUser', JSON.stringify(resetUser));

              Alert.alert('Success', 'Data cleared successfully ✅');
              navigation.goBack();

            } catch (error) {
              Alert.alert('Error', 'Reset failed');
            }
          },
        },
      ]
    );
  };

  const bg = isDark ? '#0B1220' : '#F3F4F6';
  const cardBg = isDark ? '#1B2A41' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#111827';
  const subText = isDark ? '#AAB4C5' : '#6B7280';

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle="light-content" />

      {/* HEADER */}
      <LinearGradient
        colors={isDark ? ['#1E3A8A', '#5B21B6', '#7E22CE'] : ['#2563EB', '#7E22CE', '#C026D3']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={20} color="#fff" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Settings</Text>

          <View style={{ width: 40 }} />
        </View>
      </LinearGradient>

      {/* ✅ paddingTop add kiya spacing ke liye */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30, paddingTop: 10 }}
      >
        {/* ✅ marginTop: 20 kiya */}
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
            marginTop: 20,
          }}
        >
          {/* THEME CARD */}
          <View style={[styles.card, { backgroundColor: cardBg }]}>
            <View style={styles.leftRow}>
              <LinearGradient colors={['#4F46E5', '#8B5CF6']} style={styles.iconBox}>
                <Ionicons name="moon-outline" size={18} color="#fff" />
              </LinearGradient>
              <View>
                <Text style={[styles.cardTitle, { color: textColor }]}>Theme Mode</Text>
                <Text style={[styles.subText, { color: subText }]}>
                  Switch between light and dark mode
                </Text>
              </View>
            </View>
            <Switch value={isDark} onValueChange={toggleTheme} />
          </View>

          {/* NOTIFICATIONS */}
          <View style={[styles.card, { backgroundColor: cardBg }]}>
            <View style={styles.leftRow}>
              <LinearGradient colors={['#06B6D4', '#2563EB']} style={styles.iconBox}>
                <Ionicons name="notifications-outline" size={18} color="#fff" />
              </LinearGradient>
              <View>
                <Text style={[styles.cardTitle, { color: textColor }]}>Notifications</Text>
                <Text style={[styles.subText, { color: subText }]}>
                  Manage your app alerts
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={subText} />
          </View>

          {/* PRIVACY */}
          <View style={[styles.card, { backgroundColor: cardBg }]}>
            <View style={styles.leftRow}>
              <LinearGradient colors={['#D946EF', '#8B5CF6']} style={styles.iconBox}>
                <Ionicons name="shield-checkmark-outline" size={18} color="#fff" />
              </LinearGradient>
              <View>
                <Text style={[styles.cardTitle, { color: textColor }]}>Privacy & Security</Text>
                <Text style={[styles.subText, { color: subText }]}>
                  Keep your account protected
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={subText} />
          </View>

          {/* HELP */}
          <View style={[styles.card, { backgroundColor: cardBg }]}>
            <View style={styles.leftRow}>
              <LinearGradient colors={['#F97316', '#EF4444']} style={styles.iconBox}>
                <MaterialIcons name="support-agent" size={18} color="#fff" />
              </LinearGradient>
              <View>
                <Text style={[styles.cardTitle, { color: textColor }]}>Help & Support</Text>
                <Text style={[styles.subText, { color: subText }]}>
                  Get help when needed
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={subText} />
          </View>

          {/* RESET */}
          <View style={[styles.resetCard, { backgroundColor: cardBg }]}>
            <View style={styles.leftRow}>
              <LinearGradient colors={['#F59E0B', '#F97316']} style={styles.iconBox}>
                <Ionicons name="refresh-outline" size={18} color="#fff" />
              </LinearGradient>
              <View style={{ flex: 1 }}>
                <Text style={[styles.cardTitle, { color: textColor }]}>Reset Data</Text>
                <Text style={[styles.subText, { color: subText }]}>
                  Clear SAP, semester, GPA, CGPA and saved profile
                </Text>
              </View>
            </View>
            <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
              <Text style={styles.resetText}>Reset All Data</Text>
            </TouchableOpacity>
          </View>

          {/* LOGOUT */}
          <TouchableOpacity
            style={[styles.logoutBtn, { backgroundColor: cardBg }]}
            onPress={handleLogout}
          >
            <View style={styles.leftRow}>
              <LinearGradient colors={['#EF4444', '#F97316']} style={styles.iconBox}>
                <Ionicons name="log-out-outline" size={18} color="#fff" />
              </LinearGradient>
              <View>
                <Text style={[styles.cardTitle, { color: textColor }]}>Logout</Text>
                <Text style={[styles.subText, { color: subText }]}>Sign out</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={subText} />
          </TouchableOpacity>

        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  header: {
    height: 145,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    paddingTop: 52,
    paddingHorizontal: 18,
  },

  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  headerTitle: {
    color: '#fff',
    fontSize: 26,
    fontWeight: '800',
    marginTop: -2,
  },

  card: {
    marginHorizontal: 16,
    marginBottom: 15,
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },

  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },

  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
  },

  subText: {
    fontSize: 12,
    marginTop: 2,
  },

  resetCard: {
    marginHorizontal: 16,
    marginTop: 5,
    borderRadius: 18,
    padding: 16,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },

  resetBtn: {
    marginTop: 16,
    backgroundColor: '#F59E0B',
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },

  resetText: {
    color: '#111827',
    fontWeight: '800',
  },

  logoutBtn: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
});