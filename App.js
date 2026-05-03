/**
 * Ders Görev Takip Uygulaması
 * React Native + Expo + React Native Paper (Material Design 3)
 *
 * Kurulum:
 *   npx expo install react-native-paper react-native-safe-area-context
 */

import React, { useState, useCallback } from 'react';
import { View, ScrollView, StyleSheet, Alert, StatusBar } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  Provider as PaperProvider,
  MD3LightTheme,
  Surface,
  Text,
  TextInput,
  Button,
  FAB,
  Chip,
  Card,
  Avatar,
  Divider,
  Portal,
  Modal,
  SegmentedButtons,
  ProgressBar,
  Snackbar,
} from 'react-native-paper';

// ─── Material You Tema ───────────────────────────────────────────────────────
const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#4F46E5',
    onPrimary: '#FFFFFF',
    primaryContainer: '#EEF2FF',
    onPrimaryContainer: '#312E81',
    secondary: '#7C3AED',
    secondaryContainer: '#F5F3FF',
    tertiary: '#0EA5E9',
    tertiaryContainer: '#E0F2FE',
    error: '#EF4444',
    background: '#F8F7FF',
    surface: '#FFFFFF',
    surfaceVariant: '#F1F0F9',
    outline: '#C4C3D8',
  },
  roundness: 4,
};

// ─── Sabitler ────────────────────────────────────────────────────────────────
const CATEGORIES = [
  { label: 'Matematik', icon: 'calculator', color: '#4F46E5' },
  { label: 'Fizik', icon: 'atom', color: '#7C3AED' },
  { label: 'Kimya', icon: 'flask', color: '#0EA5E9' },
  { label: 'Biyoloji', icon: 'leaf', color: '#10B981' },
  { label: 'Tarih', icon: 'book-open-variant', color: '#F59E0B' },
  { label: 'Edebiyat', icon: 'feather', color: '#EF4444' },
  { label: 'Diğer', icon: 'dots-horizontal', color: '#6B7280' },
];

const PRIORITIES = [
  { value: 'low', label: 'Düşük', color: '#10B981', bg: '#D1FAE5', icon: 'arrow-down-circle' },
  { value: 'medium', label: 'Orta', color: '#F59E0B', bg: '#FEF3C7', icon: 'minus-circle' },
  { value: 'high', label: 'Yüksek', color: '#EF4444', bg: '#FEE2E2', icon: 'arrow-up-circle' },
];

const getCat = (label) => CATEGORIES.find((c) => c.label === label) ?? CATEGORIES[6];
const getPri = (value) => PRIORITIES.find((p) => p.value === value) ?? PRIORITIES[1];

// ─── Ana Uygulama ────────────────────────────────────────────────────────────
export default function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [modalVisible, setModal] = useState(false);
  const [snackMsg, setSnackMsg] = useState('');
  const [snackVisible, setSnackVis] = useState(false);

  // Form
  const [fTitle, setFTitle] = useState('');
  const [fDesc, setFDesc] = useState('');
  const [fCat, setFCat] = useState('Matematik');
  const [fPri, setFPri] = useState('medium');
  const [titleErr, setTitleErr] = useState('');

  const showSnack = (msg) => { setSnackMsg(msg); setSnackVis(true); };

  // Görev Ekle
  const handleAdd = useCallback(() => {
    if (!fTitle.trim()) { setTitleErr('Başlık boş olamaz'); return; }
    setTitleErr('');
    setTasks((prev) => [{
      id: Date.now().toString(),
      title: fTitle.trim(),
      description: fDesc.trim(),
      category: fCat,
      priority: fPri,
      completed: false,
      createdAt: new Date().toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' }),
    }, ...prev]);
    setFTitle(''); setFDesc(''); setFCat('Matematik'); setFPri('medium');
    setModal(false);
    showSnack('✅ Görev eklendi!');
  }, [fTitle, fDesc, fCat, fPri]);

  // Toggle / Sil
  const toggleTask = (id) =>
    setTasks((prev) => prev.map((t) => t.id === id ? { ...t, completed: !t.completed } : t));

  const deleteTask = (id, title) =>
    Alert.alert('Görevi Sil', `"${title}" silinsin mi?`, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil', style: 'destructive',
        onPress: () => { setTasks((p) => p.filter((t) => t.id !== id)); showSnack('🗑 Silindi'); }
      },
    ]);

  // Filtre
  const filtered = tasks.filter((t) =>
    filter === 'active' ? !t.completed : filter === 'done' ? t.completed : true
  );

  const total = tasks.length;
  const done = tasks.filter((t) => t.completed).length;
  const active = total - done;
  const progress = total === 0 ? 0 : done / total;

  // ── Görev Kartı ─────────────────────────────────────────────────────────────
  const TaskCard = ({ item }) => {
    const cat = getCat(item.category);
    const pri = getPri(item.priority);
    return (
      <Card style={[styles.taskCard, item.completed && { opacity: 0.6 }]} mode="elevated" elevation={item.completed ? 0 : 2}>
        <View style={[styles.cardAccent, { backgroundColor: cat.color }]} />
        <Card.Content style={styles.cardContent}>
          {/* Başlık */}
          <View style={styles.cardRow}>
            <Avatar.Icon size={38} icon={cat.icon}
              style={{ backgroundColor: cat.color + '22' }} color={cat.color} />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text variant="titleMedium"
                style={[styles.taskTitle, item.completed && styles.taskTitleDone]} numberOfLines={1}>
                {item.title}
              </Text>
              {!!item.description && (
                <Text variant="bodySmall" style={styles.taskDesc} numberOfLines={2}>
                  {item.description}
                </Text>
              )}
            </View>
          </View>
          {/* Chip'ler */}
          <View style={styles.chipRow}>
            <Chip compact icon={pri.icon}
              style={[styles.priChip, { backgroundColor: pri.bg }]}
              textStyle={{ color: pri.color, fontSize: 11, fontWeight: '700' }}>
              {pri.label}
            </Chip>
            <Chip compact style={{ backgroundColor: cat.color + '18', height: 26 }}
              textStyle={{ color: cat.color, fontSize: 11, fontWeight: '700' }}>
              {item.category}
            </Chip>
            <Text variant="labelSmall" style={styles.dateText}>{item.createdAt}</Text>
          </View>
          <Divider style={{ marginVertical: 8 }} />
          {/* Aksiyonlar */}
          <View style={styles.cardActions}>
            <Button mode={item.completed ? 'outlined' : 'contained'} compact
              onPress={() => toggleTask(item.id)}
              icon={item.completed ? 'undo-variant' : 'check-circle'}
              style={[styles.actionBtn,
              item.completed ? { borderColor: '#F59E0B' } : { backgroundColor: '#4F46E5' }]}
              labelStyle={{ fontSize: 12 }}
              textColor={item.completed ? '#F59E0B' : '#fff'}>
              {item.completed ? 'Geri Al' : 'Tamamla'}
            </Button>
            <Button mode="outlined" compact
              onPress={() => deleteTask(item.id, item.title)}
              icon="delete-outline"
              style={[styles.actionBtn, { borderColor: '#EF4444' }]}
              labelStyle={{ fontSize: 12 }}
              textColor="#EF4444">
              Sil
            </Button>
          </View>
        </Card.Content>
      </Card>
    );
  };

  // ─── Render ──────────────────────────────────────────────────────────────────
  return (
    <PaperProvider theme={theme}>
      <SafeAreaProvider>
        <SafeAreaView style={styles.safe} edges={['top']}>
          <StatusBar barStyle="light-content" backgroundColor="#4F46E5" />

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerBg} />
            <View style={styles.headerContent}>
              <View>
                <Text variant="headlineSmall" style={styles.headerTitle}>📚 Görev Takip</Text>
                <Text variant="bodySmall" style={styles.headerSub}>React Native + Expo</Text>
              </View>
              <Surface style={styles.headerBadge} elevation={3}>
                <Text style={styles.headerBadgeText}>{active} aktif</Text>
              </Surface>
            </View>
            <View style={styles.progressWrap}>
              <View style={styles.progressLabels}>
                <Text variant="labelSmall" style={{ color: '#c7d2fe' }}>Tamamlanma oranı</Text>
                <Text variant="labelSmall" style={{ color: '#fff', fontWeight: '700' }}>
                  {total === 0 ? '—' : `${done}/${total}`}
                </Text>
              </View>
              <ProgressBar progress={progress} color="#a5b4fc" style={styles.progressBar} />
            </View>
          </View>

          {/* İstatistikler */}
          <View style={styles.statsRow}>
            {[
              { label: 'Toplam', value: total, color: '#4F46E5', bg: '#EEF2FF' },
              { label: 'Aktif', value: active, color: '#F59E0B', bg: '#FFFBEB' },
              { label: 'Bitti', value: done, color: '#10B981', bg: '#ECFDF5' },
            ].map((s) => (
              <Surface key={s.label} style={[styles.statCard, { backgroundColor: s.bg }]} elevation={1}>
                <Text style={[styles.statNum, { color: s.color }]}>{s.value}</Text>
                <Text variant="labelSmall" style={[styles.statLabel, { color: s.color }]}>{s.label}</Text>
              </Surface>
            ))}
          </View>

          {/* Filtreler */}
          <View style={styles.filterWrap}>
            <SegmentedButtons
              value={filter}
              onValueChange={setFilter}
              buttons={[
                { value: 'all', label: 'Tümü', icon: 'format-list-bulleted' },
                { value: 'active', label: 'Aktif', icon: 'clock-outline' },
                { value: 'done', label: 'Bitti', icon: 'check-all' },
              ]}
              style={styles.segmented}
              theme={{ colors: { secondaryContainer: '#EEF2FF', onSecondaryContainer: '#4F46E5' } }}
            />
          </View>

          {/* Liste */}
          <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
            {filtered.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyIcon}>
                  {filter === 'done' ? '🏆' : filter === 'active' ? '☕' : '📋'}
                </Text>
                <Text variant="titleMedium" style={styles.emptyTitle}>
                  {filter === 'all' ? 'Henüz görev yok' :
                    filter === 'active' ? 'Aktif görev yok' : 'Tamamlanan yok'}
                </Text>
                <Text variant="bodySmall" style={styles.emptySub}>
                  {filter === 'all' ? 'Sağ alttaki + butonuna dokunun' : 'Filtre değiştirin'}
                </Text>
              </View>
            ) : (
              filtered.map((item) => <TaskCard key={item.id} item={item} />)
            )}
          </ScrollView>

          {/* FAB */}
          <FAB icon="plus" label="Görev Ekle" style={styles.fab}
            onPress={() => setModal(true)} color="#fff" />

          {/* Modal Form */}
          <Portal>
            <Modal visible={modalVisible} onDismiss={() => setModal(false)}
              contentContainerStyle={styles.modal}>
              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                <Text variant="headlineSmall" style={styles.modalTitle}>✏️ Yeni Görev</Text>

                <TextInput label="Görev Başlığı *" value={fTitle}
                  onChangeText={(t) => { setFTitle(t); if (t.trim()) setTitleErr(''); }}
                  error={!!titleErr} mode="outlined" style={styles.input}
                  left={<TextInput.Icon icon="pencil" />} />
                {!!titleErr && <Text variant="labelSmall" style={styles.errorText}>{titleErr}</Text>}

                <TextInput label="Açıklama (isteğe bağlı)" value={fDesc}
                  onChangeText={setFDesc} mode="outlined" multiline numberOfLines={3}
                  style={[styles.input, { marginTop: 10 }]}
                  left={<TextInput.Icon icon="text" />} />

                <Text variant="labelLarge" style={styles.sectionLabel}>Kategori</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.chipGroup}>
                    {CATEGORIES.map((c) => (
                      <Chip key={c.label} selected={fCat === c.label}
                        onPress={() => setFCat(c.label)} icon={c.icon}
                        style={[styles.selectChip,
                        fCat === c.label ? { backgroundColor: c.color } : { backgroundColor: c.color + '18' }]}
                        textStyle={{ color: fCat === c.label ? '#fff' : c.color, fontWeight: '700', fontSize: 12 }}>
                        {c.label}
                      </Chip>
                    ))}
                  </View>
                </ScrollView>

                <Text variant="labelLarge" style={styles.sectionLabel}>Öncelik</Text>
                <View style={styles.priGroup}>
                  {PRIORITIES.map((p) => (
                    <Button key={p.value}
                      mode={fPri === p.value ? 'contained' : 'outlined'}
                      onPress={() => setFPri(p.value)} icon={p.icon}
                      style={[styles.priBtn,
                      fPri === p.value ? { backgroundColor: p.color } : { borderColor: p.color }]}
                      labelStyle={{ fontSize: 12 }}
                      textColor={fPri === p.value ? '#fff' : p.color} compact>
                      {p.label}
                    </Button>
                  ))}
                </View>

                <View style={styles.modalActions}>
                  <Button mode="outlined" onPress={() => setModal(false)}
                    style={{ flex: 1, marginRight: 8 }} textColor="#6B7280">
                    Vazgeç
                  </Button>
                  <Button mode="contained" onPress={handleAdd}
                    style={{ flex: 1, backgroundColor: '#4F46E5' }} icon="plus">
                    Ekle
                  </Button>
                </View>
              </ScrollView>
            </Modal>
          </Portal>

          {/* Snackbar */}
          <Snackbar visible={snackVisible} onDismiss={() => setSnackVis(false)} duration={2200}
            style={styles.snack}
            action={{ label: 'Tamam', textColor: '#a5b4fc', onPress: () => setSnackVis(false) }}>
            <Text style={{ color: '#fff' }}>{snackMsg}</Text>
          </Snackbar>
        </SafeAreaView>
      </SafeAreaProvider>
    </PaperProvider>
  );
}

// ─── StyleSheet ───────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8F7FF' },

  // Header
  header: { paddingBottom: 16, overflow: 'hidden' },
  headerBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#4F46E5',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerContent: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 16, paddingBottom: 10,
  },
  headerTitle: { color: '#fff', fontWeight: '800', letterSpacing: 0.3 },
  headerSub: { color: '#c7d2fe', marginTop: 2 },
  headerBadge: { backgroundColor: '#6366f1', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6 },
  headerBadgeText: { color: '#fff', fontWeight: '800', fontSize: 13 },
  progressWrap: { paddingHorizontal: 20, paddingBottom: 4 },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  progressBar: { height: 6, borderRadius: 3, backgroundColor: '#6366f1' },

  // Stats
  statsRow: { flexDirection: 'row', paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6, gap: 10 },
  statCard: { flex: 1, borderRadius: 16, paddingVertical: 12, alignItems: 'center' },
  statNum: { fontSize: 28, fontWeight: '900', lineHeight: 32 },
  statLabel: { marginTop: 2, fontWeight: '700' },

  // Filter
  filterWrap: { paddingHorizontal: 16, paddingBottom: 8 },
  segmented: { borderRadius: 12 },

  // List
  listContent: { paddingHorizontal: 16, paddingBottom: 120 },

  // Task Card
  taskCard: { marginBottom: 12, borderRadius: 18, overflow: 'hidden' },
  cardAccent: { height: 4 },
  cardContent: { padding: 14 },
  cardRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  taskTitle: { fontSize: 15, fontWeight: '800', color: '#1e1b4b', lineHeight: 20 },
  taskTitleDone: { textDecorationLine: 'line-through', color: '#9ca3af' },
  taskDesc: { color: '#6B7280', marginTop: 2, lineHeight: 17 },
  chipRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  priChip: { height: 26 },
  dateText: { color: '#9ca3af', marginLeft: 'auto', fontSize: 11 },
  cardActions: { flexDirection: 'row', gap: 8 },
  actionBtn: { flex: 1, borderRadius: 10 },

  // FAB
  fab: { position: 'absolute', right: 20, bottom: 28, backgroundColor: '#4F46E5', borderRadius: 18 },

  // Modal
  modal: { backgroundColor: '#fff', borderRadius: 24, marginHorizontal: 16, padding: 24, maxHeight: '90%' },
  modalTitle: { fontWeight: '800', color: '#1e1b4b', marginBottom: 16 },
  input: { backgroundColor: '#fff' },
  errorText: { color: '#EF4444', marginTop: 2, marginLeft: 4 },
  sectionLabel: { color: '#4F46E5', fontWeight: '800', marginTop: 16, marginBottom: 8 },
  chipGroup: { flexDirection: 'row', gap: 8, paddingBottom: 4 },
  selectChip: { height: 32 },
  priGroup: { flexDirection: 'row', gap: 8, marginBottom: 4 },
  priBtn: { flex: 1, borderRadius: 10 },
  modalActions: { flexDirection: 'row', marginTop: 20 },

  // Empty
  emptyState: { alignItems: 'center', paddingVertical: 64 },
  emptyIcon: { fontSize: 56, marginBottom: 12 },
  emptyTitle: { color: '#4F46E5', fontWeight: '800', marginBottom: 4 },
  emptySub: { color: '#9ca3af' },

  // Snack
  snack: { backgroundColor: '#1e1b4b', borderRadius: 12, marginBottom: 8 },
});