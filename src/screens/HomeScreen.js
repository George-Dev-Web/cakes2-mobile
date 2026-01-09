import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import client from '../api/client';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen({ navigation }) {
  const [cakes, setCakes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCakes();
  }, []);

  const fetchCakes = async () => {
    try {
      const { data } = await client.get('/cakes');
      setCakes(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const renderCake = ({ item }) => (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => navigation.navigate('CakeDetail', { cake: item })}
    >
      <Image 
        source={{ uri: item.image_url || 'https://placehold.co/400x300.png' }} 
        style={styles.image} 
      />
      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.price}>KSh {item.price.toLocaleString()}</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) return <ActivityIndicator size="large" color="#ff6b9d" style={styles.loader} />;

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Delicious Cakes 🎂</Text>
      <FlatList
        data={cakes}
        renderItem={renderCake}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.list}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  loader: { flex: 1, justifyContent: 'center' },
  header: { fontSize: 24, fontWeight: 'bold', color: '#ff6b9d', padding: 20 },
  list: { padding: 16 },
  card: { backgroundColor: 'white', borderRadius: 12, marginBottom: 16, overflow: 'hidden', elevation: 3 },
  image: { width: '100%', height: 200 },
  info: { padding: 12 },
  name: { fontSize: 18, fontWeight: '600' },
  price: { fontSize: 16, color: '#ff6b9d', marginTop: 4, fontWeight: 'bold' },
});
