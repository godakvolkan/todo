import React, { useState } from 'react';
import { StyleSheet, View, ScrollView, FlatList, KeyboardAvoidingView, Platform, TouchableOpacity, Image, ImageBackground } from 'react-native';
import {
  Provider as PaperProvider,
  MD3LightTheme as DefaultTheme,
  Text,
  Card,
  FAB,
  Portal,
  Modal,
  TextInput,
  Button,
  IconButton,
  Divider,
  Snackbar,
  Checkbox
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

// --- Basit Tema Tanımı ---
const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#2196F3', // Standart Mavi
    secondary: '#757575',
    background: '#ffffff', // Bembeyaz arka plan
    surface: '#f5f5f5',
  },
  roundness: 4, // Daha köşeli, öğrenci işi gibi
};

// --- Örnek Veriler ---
const INITIAL_TASKS = [
  { id: '1', title: 'Matematik Ödevi', category: 'Ders', priority: 'Yüksek', completed: false },
  { id: '2', title: 'Kimya Deneyi', category: 'Bilim', priority: 'Orta', completed: false },
  { id: '3', title: 'Bahçe Bakımı', category: 'Ev', priority: 'Düşük', completed: true },
];

const PRIORITIES = ['Düşük', 'Orta', 'Yüksek'];
const CATEGORIES = ['Ders', 'Bilim', 'Ev', 'İş', 'Sağlık', 'Alışveriş', 'Eğlence', 'Spor', 'Seyahat', 'Hobi', 'Kişisel', 'Diğer'];

// --- Bileşenler ---

const SimpleHeader = ({ total, active, completed, userName, onSettingsPress }) => {
  return (
    <View style={styles.header}>
      <StatusBar style="dark" />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Merhaba, {userName}</Text>
          <View style={styles.statsRow}>
            <Text style={styles.statText}>Toplam: {total}</Text>
            <Text style={styles.statText}>Aktif: {active}</Text>
            <Text style={styles.statText}>Biten: {completed}</Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <IconButton icon="cog" size={20} onPress={onSettingsPress} />
          <Image 
            source={require('./assets/indir.png')} 
            style={{ width: 45, height: 45, borderRadius: 10, marginLeft: 5 }} 
          />
        </View>
      </View>
    </View>
  );
};

const TaskItem = ({ task, onToggle, onDelete }) => {
  return (
    <Card style={styles.taskCard}>
      <Card.Content style={styles.cardInner}>
        <View style={styles.taskInfo}>
          <Checkbox
            status={task.completed ? 'checked' : 'unchecked'}
            onPress={() => onToggle(task.id)}
          />
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={[styles.taskTitle, task.completed && styles.completedText]}>
              {task.title}
            </Text>
            {task.description ? (
              <Text style={styles.taskDescription}>{task.description}</Text>
            ) : null}
            <Text style={styles.taskMeta}>{task.category} - {task.priority}</Text>
          </View>
        </View>
        <IconButton
          icon="delete"
          iconColor="#f44336"
          size={20}
          onPress={() => onDelete(task.id)}
        />
      </Card.Content>
    </Card>
  );
};

const AppContent = () => {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [modalVisible, setModalVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [filter, setFilter] = useState('Hepsi');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Ders');
  const [priority, setPriority] = useState('Orta');
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [msg, setMsg] = useState('');
  const [userName, setUserName] = useState('Volkan Godak');

  const totalCount = tasks.length;
  const completedCount = tasks.filter(t => t.completed).length;
  const activeCount = totalCount - completedCount;

  const filteredTasks = tasks.filter(t => {
    if (filter === 'Aktif') return !t.completed;
    if (filter === 'Biten') return t.completed;
    return true;
  });

  const addTask = () => {
    if (!title.trim()) {
      setMsg('HATA: Görev başlığı boş olamaz!');
      setSnackbarVisible(true);
      return;
    }
    const newTask = {
      id: Date.now().toString(),
      title,
      description,
      category,
      priority,
      completed: false,
    };
    setTasks([...tasks, newTask]);
    setTitle('');
    setDescription('');
    setModalVisible(false);
    setMsg('Eklendi!');
    setSnackbarVisible(true);
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
    setMsg('Silindi.');
    setSnackbarVisible(true);
  };

  return (
    <ImageBackground 
      source={require('./assets/avatar.png')} 
      style={styles.container}
      imageStyle={{ opacity: 0.1, resizeMode: 'cover' }}
    >
      <SafeAreaView style={{ flex: 1 }}>
        <SimpleHeader 
          total={totalCount} 
          active={activeCount} 
          completed={completedCount} 
          userName={userName} 
          onSettingsPress={() => setSettingsVisible(true)}
        />
        
        <View style={styles.topButtons}>
          <View style={{ flexDirection: 'row' }}>
            {['Hepsi', 'Aktif', 'Biten'].map(f => (
              <TouchableOpacity 
                key={f} 
                onPress={() => setFilter(f)}
                style={[styles.filterBtn, filter === f && styles.activeFilterBtn]}
              >
                <Text style={{ fontSize: 12, color: filter === f ? '#fff' : '#000' }}>{f}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

      <FlatList
        data={filteredTasks}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TaskItem task={item} onToggle={toggleTask} onDelete={deleteTask} />
        )}
        contentContainerStyle={{ padding: 10 }}
      />

      <Portal>
        <Modal
          visible={modalVisible}
          onDismiss={() => setModalVisible(false)}
          contentContainerStyle={styles.modal}
        >
          <Text style={styles.modalTitle}>Yeni Görev Ekle</Text>
          <TextInput
            label="Başlık"
            value={title}
            onChangeText={setTitle}
            style={styles.input}
          />
          <TextInput
            label="Açıklama"
            value={description}
            onChangeText={setDescription}
            style={styles.input}
            multiline
          />
          
          <Text style={styles.label}>Kategori Seçin:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pickerContainer}>
            {CATEGORIES.map(c => (
              <TouchableOpacity 
                key={c} 
                onPress={() => setCategory(c)}
                style={[styles.miniBtn, category === c && styles.activeBtn]}
              >
                <Text style={{ fontSize: 12 }}>{c}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.label}>Öncelik Seçin:</Text>
          <View style={styles.pickerContainer}>
            {PRIORITIES.map(p => (
              <TouchableOpacity 
                key={p} 
                onPress={() => setPriority(p)}
                style={[styles.miniBtn, priority === p && styles.activeBtn]}
              >
                <Text style={{ fontSize: 12 }}>{p}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Button mode="contained" onPress={addTask} style={{ marginTop: 10 }}>
            Kaydet
          </Button>
          <Button onPress={() => setModalVisible(false)}>Kapat</Button>
        </Modal>

        <Modal
          visible={settingsVisible}
          onDismiss={() => setSettingsVisible(false)}
          contentContainerStyle={styles.modal}
        >
          <Text style={styles.modalTitle}>Ayarlar</Text>
          <Divider />
          <View style={{ marginVertical: 15 }}>
            <TextInput
              label="Kullanıcı Adı"
              value={userName}
              onChangeText={setUserName}
              style={{ marginBottom: 15, backgroundColor: '#fff' }}
            />
            <Button mode="contained-tonal" onPress={() => {}} style={{ marginBottom: 10 }}>
              Yedekle
            </Button>
            <Button 
              buttonColor="#ffebee" 
              textColor="#c62828" 
              onPress={() => {
                setMsg('HATA: Dosya bulunamadı!');
                setSnackbarVisible(true);
              }}
            >
              Geri Yükle (Hatalı)
            </Button>
          </View>
          <Text style={{ textAlign: 'center', fontSize: 10 }}>Öğrenci No: 123456789</Text>
          <Button onPress={() => setSettingsVisible(false)}>Kapat</Button>
        </Modal>
      </Portal>

      <FAB
        icon="plus"
        onPress={() => setModalVisible(true)}
        style={styles.fab}
      />

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={2000}
      >
        {msg}
      </Snackbar>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <AppContent />
      </PaperProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    padding: 20,
    backgroundColor: '#e3f2fd',
    borderBottomWidth: 1,
    borderBottomColor: '#bbdefb',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1976d2',
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: 10,
  },
  statText: {
    marginRight: 20,
    fontSize: 14,
  },
  topButtons: {
    padding: 10,
    alignItems: 'flex-end',
  },
  taskCard: {
    marginBottom: 8,
    backgroundColor: '#fafafa',
    borderWidth: 1,
    borderColor: '#eee',
    elevation: 0, // Gölgeleri kaldırdık
  },
  cardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  taskInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  taskDescription: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  taskMeta: {
    fontSize: 12,
    color: '#757575',
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#bdbdbd',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#2196F3',
  },
  modal: {
    backgroundColor: 'white',
    padding: 20,
    margin: 20,
    borderRadius: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  input: {
    marginBottom: 10,
    backgroundColor: '#fff',
  },
  label: {
    marginTop: 10,
    fontSize: 14,
    fontWeight: 'bold',
  },
  pickerContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginVertical: 10,
  },
  miniBtn: {
    padding: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    margin: 4,
    borderRadius: 4,
  },
  activeBtn: {
    backgroundColor: '#bbdefb',
    borderColor: '#2196F3',
  },
  filterBtn: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#ccc',
    marginRight: 6,
    borderRadius: 15,
    backgroundColor: '#fff',
  },
  activeFilterBtn: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  }
});