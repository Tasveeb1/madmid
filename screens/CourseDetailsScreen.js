import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function CourseDetailsScreen({ route, navigation }) {
  const { course } = route.params;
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

  const bg = darkMode ? '#0B1220' : '#F3F4F6';
  const card = darkMode ? '#1B2A41' : '#FFFFFF';
  const text = darkMode ? '#FFFFFF' : '#111827';
  const sub = darkMode ? '#AAB4C5' : '#6B7280';

  return (
    <ScrollView style={{ backgroundColor: bg }}>

      {/* 🔥 HEADER */}
      <LinearGradient
        colors={darkMode ? ['#1E3A8A', '#5B21B6', '#7E22CE'] : ['#2563EB', '#7E22CE', '#C026D3']}
        style={styles.header}
      >
        

        <Text style={styles.title}>{course.name}</Text>
        <Text style={{ color: '#E5E7EB' }}>Course ID: {course.id}</Text>
      </LinearGradient>

      {/* 📌 INFO CARD */}
      <View style={[styles.card, { backgroundColor: card }]}>
        
        <View style={styles.row}>
          <Ionicons name="person-outline" size={20} color="#6366F1" />
          <Text style={[styles.infoText, { color: text }]}>
            {course.instructor}
          </Text>
        </View>

        <View style={styles.row}>
          <Ionicons name="school-outline" size={20} color="#A855F7" />
          <Text style={[styles.infoText, { color: text }]}>
            {course.credit} Credits
          </Text>
        </View>

        <View style={styles.row}>
          <Ionicons name="calendar-outline" size={20} color="#EC4899" />
          <Text style={[styles.infoText, { color: text }]}>
            {course.schedule}
          </Text>
        </View>

        <View style={styles.row}>
          <Ionicons name="location-outline" size={20} color="#22C55E" />
          <Text style={[styles.infoText, { color: text }]}>
            {course.location}
          </Text>
        </View>

      </View>

      {/* 📘 DESCRIPTION */}
      <View style={[styles.card, { backgroundColor: card }]}>
        <Text style={[styles.heading, { color: text }]}>
          Course Description
        </Text>
        <Text style={{ color: sub }}>{course.description}</Text>
      </View>

      {/* 📂 MATERIALS */}
      <View style={[styles.card, { backgroundColor: card }]}>
        <Text style={[styles.heading, { color: text }]}>
          Course Materials & Resources
        </Text>

        <View style={styles.resourceRow}>
          <Text style={{ color: text }}>📄 Course Syllabus</Text>
          <Text style={styles.link}>Download</Text>
        </View>

        <View style={styles.resourceRow}>
          <Text style={{ color: text }}>📘 Lecture Notes</Text>
          <Text style={styles.link}>View</Text>
        </View>

        <View style={styles.resourceRow}>
          <Text style={{ color: text }}>📝 Assignments</Text>
          <Text style={styles.link}>Open</Text>
        </View>

        <View style={styles.resourceRow}>
          <Text style={{ color: text }}>🎥 Recorded Lectures</Text>
          <Text style={styles.link}>Watch</Text>
        </View>
      </View>

      {/* 📊 PERFORMANCE */}
      <View style={[styles.card, { backgroundColor: card }]}>
        <Text style={[styles.heading, { color: text }]}>
          Your Performance
        </Text>

        <View style={styles.performanceRow}>
          <Text style={styles.blue}>{course.performance.attendance}</Text>
          <Text style={styles.green}>{course.performance.grade}</Text>
        </View>

        <View style={styles.performanceRow}>
          <Text style={{ color: '#EF4444' }}>
            {course.performance.assignments}
          </Text>
          <Text style={{ color: '#22C55E' }}>
            {course.performance.exams}
          </Text>
        </View>
      </View>

      {/* 🔘 BUTTONS */}
     <TouchableOpacity 
  style={styles.backBtn}
  onPress={() => navigation.navigate('Courses')}
>
  <Text style={{ color: text }}>← Back to All Courses</Text>
</TouchableOpacity>

      <TouchableOpacity 
  style={styles.dashboardBtn}
  onPress={() => navigation.navigate('Home')}
>
  <Text style={{ color: '#ffffff' }}>Go to Dashboard</Text>
</TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 180,
    padding: 20,
    justifyContent: 'center',
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },

  title: {
    color: '#fff',
    fontSize: 26,
    fontWeight: '800',
    marginTop: 10,
  },

  card: {
    margin: 15,
    padding: 15,
    borderRadius: 15,
    elevation: 4,
  },

  heading: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },

  infoText: {
    marginLeft: 10,
    fontSize: 14,
  },

  resourceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },

  link: {
    color: '#6366F1',
    fontWeight: '600',
  },

  performanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },

  blue: {
    color: '#6366F1',
    fontSize: 18,
    fontWeight: 'bold',
  },

  green: {
    color: '#22C55E',
    fontSize: 18,
    fontWeight: 'bold',
  },

  backBtn: {
    marginHorizontal: 20,
    marginTop: 10,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#adadad',
  },

  dashboardBtn: {
    margin: 20,
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#4F46E5',
  },
});