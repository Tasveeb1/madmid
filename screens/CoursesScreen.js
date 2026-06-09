import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useState } from 'react';
import {
    FlatList,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

export default function CoursesScreen() {
  const navigation = useNavigation();
  const [search, setSearch] = useState('');
  const [darkMode, setDarkMode] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const loadTheme = async () => {
        const theme = await AsyncStorage.getItem('darkMode');
        setDarkMode(theme === 'true');
      };
      loadTheme();
    }, [])
  );

  const courses = [
    {
      id: '1',
      name: 'Advanced Web Development',
      instructor: 'Dr. Sarah Johnson',
      credit: 3,
      schedule: 'Mon, Wed, Fri - 9:00 AM',
      location: 'Room 201',
      performance: { attendance: '95%', grade: 'A' },
    },
    {
      id: '2',
      name: 'Database Systems',
      instructor: 'Prof. Khan',
      credit: 3,
      schedule: 'Tue, Thu - 11:00 AM',
      location: 'Lab 3',
      performance: { attendance: '88%', grade: 'B+' },
    },
    {
      id: '3',
      name: 'Artificial Intelligence',
      instructor: 'Dr. John',
      credit: 3,
      schedule: 'Mon, Wed - 2:00 PM',
      location: 'AI Lab',
      performance: { attendance: '92%', grade: 'A-' },
    },
    {
      id: '4',
      name: 'Computer Networks',
      instructor: 'Prof. Smith',
      credit: 3,
      schedule: 'Tue, Thu - 1:00 PM',
      location: 'Room 105',
      performance: { attendance: '90%', grade: 'B' },
    },
    {
      id: '5',
      name: 'Software Engineering',
      instructor: 'Dr. Ali',
      credit: 4,
      schedule: 'Mon, Wed, Fri - 11:00 AM',
      location: 'Room 310',
      performance: { attendance: '96%', grade: 'A' },
    },
    {
      id: '6',
      name: 'Mobile App Development',
      instructor: 'Dr. Ahmed',
      credit: 3,
      schedule: 'Fri - 3:00 PM',
      location: 'Mobile Lab',
      performance: { attendance: '93%', grade: 'A-' },
    },
  ];

  const filteredCourses = courses.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const bg = darkMode ? '#0B1220' : '#F3F4F6';
  const card = darkMode ? '#1B2A41' : '#FFFFFF';
  const text = darkMode ? '#FFFFFF' : '#111827';
  const sub = darkMode ? '#AAB4C5' : '#6B7280';

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={darkMode ? 'light-content' : 'dark-content'} />

      {/* HEADER */}
      <LinearGradient
        colors={darkMode ? ['#1E3A8A', '#5B21B6'] : ['#2563EB', '#7E22CE']}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>My Courses</Text>
        <Text style={styles.headerSub}>Tap to view details</Text>
      </LinearGradient>

      {/* SEARCH */}
      <View style={[styles.searchBox, { backgroundColor: card }]}>
        <Ionicons name="search" size={18} color={sub} />
        <TextInput
          placeholder="Search course..."
          placeholderTextColor={sub}
          value={search}
          onChangeText={setSearch}
          style={[styles.input, { color: text }]}
        />
      </View>

      {/* CARDS */}
      <FlatList
        data={filteredCourses}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 20 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() =>
              navigation.navigate('CourseDetails', { course: item })
            }
            style={[styles.card, { backgroundColor: card }]}
          >
            {/* TOP ROW */}
            <View style={styles.rowBetween}>
              <Text style={[styles.name, { color: text }]}>
                {item.name}
              </Text>
              <Ionicons name="chevron-forward" size={20} color={sub} />
            </View>

            {/* INSTRUCTOR */}
            <Text style={[styles.subText, { color: sub }]}>
              👨‍🏫 {item.instructor}
            </Text>

            {/* INFO ROW */}
            <View style={styles.infoRow}>
              <Text style={{ color: sub }}>📅 {item.schedule}</Text>
              <Text style={{ color: sub }}>📍 {item.location}</Text>
            </View>

            {/* BOTTOM TAGS */}
            <View style={styles.tagRow}>
              <View style={styles.tag}>
                <Text style={styles.tagText}>
                  {item.credit} Credits
                </Text>
              </View>

              <View style={styles.tag}>
                <Text style={styles.tagText}>
                  Grade: {item.performance.grade}
                </Text>
              </View>

              <View style={styles.tag}>
                <Text style={styles.tagText}>
                  {item.performance.attendance}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    height: 140,
    paddingTop: 50,
    paddingHorizontal: 18,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },

  headerTitle: {
    color: '#fff',
    fontSize: 26,
    fontWeight: '800',
  },

  headerSub: {
    color: '#E5E7EB',
    marginTop: 5,
  },

  searchBox: {
    margin: 15,
    padding: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
  },

  input: {
    marginLeft: 8,
    flex: 1,
  },

  card: {
    marginHorizontal: 15,
    marginBottom: 12,
    padding: 15,
    borderRadius: 18,
    elevation: 4,
  },

  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  name: {
    fontSize: 16,
    fontWeight: '800',
    flex: 1,
  },

  subText: {
    marginTop: 5,
    fontSize: 13,
  },

  infoRow: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
  },

  tag: {
    backgroundColor: '#6366F1',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 20,
    marginRight: 8,
    marginTop: 5,
  },

  tagText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
});