import React, { useEffect, useState } from 'react';
import { SafeAreaView, View, Text, FlatList, TouchableOpacity, Button, TextInput, StyleSheet, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
// Firebase will be optional; if user provides firebaseConfig.js it will initialize
let firebase = null;
try {
  firebase = require('./firebase/firebaseConfig').default;
} catch (e) {
  // firebase not configured yet
  firebase = null;
}

const LESSONS = [
  { id: 'sql-1', title: 'Intro to SQL — SELECT & WHERE', type: 'lesson', duration: '20m' },
  { id: 'sql-2', title: 'Joins — INNER & LEFT', type: 'lesson', duration: '25m' },
  { id: 'excel-1', title: 'Excel — Pivot Tables', type: 'lesson', duration: '30m' },
  { id: 'py-1', title: 'Python — pandas basics', type: 'lesson', duration: '40m' },
  { id: 'quiz-1', title: 'Quick quiz — SQL basics', type: 'quiz', duration: '5m' },
];

export default function App() {
  const [progress, setProgress] = useState({});
  const [selected, setSelected] = useState(null);
  const [chatText, setChatText] = useState('');
  const [chatHistory, setChatHistory] = useState([]);

  useEffect(() => {
    (async () => {
      const raw = await AsyncStorage.getItem('datapath_progress_v1');
      if (raw) setProgress(JSON.parse(raw));
    })();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem('datapath_progress_v1', JSON.stringify(progress));
    // attempt to sync to Firestore if firebase configured
    if (firebase && firebase.firestore && firebase.auth && firebase.auth.currentUser) {
      const uid = firebase.auth().currentUser.uid;
      firebase.firestore().collection('users').doc(uid).set({ progress }, { merge: true });
    }
  }, [progress]);

  function toggleDone(id) {
    setProgress(p => ({ ...p, [id]: !p[id] }));
  }

  function openLesson(lesson) {
    setSelected(lesson);
    if (lesson.type !== 'quiz') {
      setProgress(p => ({ ...p, [lesson.id]: true }));
    }
  }

  async function sendChat() {
    if (!chatText.trim()) return;
    const message = chatText.trim();
    setChatHistory(h => [...h, { role: 'user', text: message }]);
    setChatText('');
    try {
      // Calls your deployed cloud function endpoint. Replace the URL if deploying elsewhere.
      const FUNCTION_URL = 'https://us-central1-YOUR_FIREBASE_PROJECT.cloudfunctions.net/api/openai-proxy';
      const resp = await fetch(FUNCTION_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: message })
      });
      const json = await resp.json();
      const answer = (json?.choices?.[0]?.message?.content) || json?.result || JSON.stringify(json);
      setChatHistory(h => [...h, { role: 'assistant', text: answer }]);
    } catch (err) {
      Alert.alert('Chat failed', String(err));
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>DataPath Coach (MVP)</Text>
      </View>
      <View style={{flex:1}}>
        <FlatList
          data={LESSONS}
          keyExtractor={item => item.id}
          renderItem={({item}) => (
            <View style={styles.card}>
              <View>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardMeta}>{item.duration} • {item.type}</Text>
              </View>
              <View style={{flexDirection:'row', alignItems:'center'}}>
                <TouchableOpacity onPress={() => openLesson(item)} style={styles.openBtn}>
                  <Text style={{color:'#fff'}}>Open</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => toggleDone(item.id)} style={styles.checkBtn}>
                  <Text>{progress[item.id] ? '✅' : '◻️'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      </View>

      <View style={styles.chatBox}>
        <TextInput value={chatText} onChangeText={setChatText} placeholder="Ask me anything..." style={styles.input} />
        <Button title="Send" onPress={sendChat} />
      </View>

      <View style={styles.chatHistory}>
        <Text style={{fontWeight:'600'}}>Chat</Text>
        {chatHistory.map((m,i) => (
          <View key={i} style={{marginTop:6}}>
            <Text style={{fontWeight: m.role==='user' ? '700':'400'}}>{m.role}: {m.text}</Text>
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, padding:12, backgroundColor:'#f7f7fb' },
  header: { marginBottom:6 },
  title: { fontSize:20, fontWeight:'700' },
  card: { padding:12, backgroundColor:'#fff', borderRadius:10, marginBottom:8, flexDirection:'row', justifyContent:'space-between', alignItems:'center', elevation:1 },
  cardTitle: { fontSize:16, fontWeight:'600' },
  cardMeta: { color:'#666', fontSize:12 },
  openBtn: { backgroundColor:'#111827', padding:8, borderRadius:8, marginRight:8 },
  checkBtn: { padding:6 },
  chatBox: { flexDirection:'row', gap:8, alignItems:'center', marginTop:8 },
  input: { flex:1, backgroundColor:'#fff', padding:8, borderRadius:8, marginRight:8 }
});
