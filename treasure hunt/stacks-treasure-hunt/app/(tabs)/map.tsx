import React, { useState, useEffect } from 'react';
import { StyleSheet, Alert, View, Platform, Text } from 'react-native';
import * as SecureStore from "expo-secure-store";
import * as Location from "expo-location";

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';

// Dynamic imports for native components
let MapView: any = null;
let Marker: any = null;

if (Platform.OS !== 'web') {
  try {
    const MapModule = require('react-native-maps');
    MapView = MapModule.default;
    Marker = MapModule.Marker;
  } catch (error) {
    console.log('react-native-maps not available');
  }
}

interface TreasureData {
  id: string;
  location: {
    lat: number;
    lng: number;
  };
  clues: string;
  amount: number;
  hiderAddress: string;
  recipientAddress: string;
}

export default function TabTwoScreen() {
  const [treasures, setTreasures] = useState<TreasureData[]>([]);
  const [currentLocation, setCurrentLocation] = useState<{lat: number, lng: number} | null>(null);
  const [userAddress, setUserAddress] = useState("");

  useEffect(() => {
    initializeMap();
  }, []);

  const initializeMap = async () => {
    // Get user's address to identify their own treasures
    try {
      const storedMnemonic = await SecureStore.getItemAsync("mnemonic");
      if (storedMnemonic) {
        setUserAddress("user-address"); // Placeholder
      }
    } catch (error) {
      console.log("No wallet found");
    }

    // Request location permissions
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Location permission is required for the map!');
      return;
    }

    // Get current location
    await getCurrentLocation();
    
    // Load treasures
    await loadTreasures();
  };

  const getCurrentLocation = async () => {
    try {
      const { coords } = await Location.getCurrentPositionAsync({ 
        accuracy: Location.Accuracy.High 
      });
      setCurrentLocation({ lat: coords.latitude, lng: coords.longitude });
    } catch (error: any) {
      console.log(`Location error: ${error?.message || 'Unknown error'}`);
      // Fallback to a default location (San Francisco)
      setCurrentLocation({ lat: 37.7749, lng: -122.4194 });
    }
  };

  const loadTreasures = async () => {
    try {
      const storedTreasures = await SecureStore.getItemAsync("treasures");
      if (storedTreasures) {
        const treasureList = JSON.parse(storedTreasures);
        setTreasures(treasureList);
      } else {
        setTreasures([]);
      }
    } catch (error: any) {
      console.log(`Error loading treasures: ${error?.message || 'Unknown error'}`);
    }
  };

  const calculateDistance = (loc1: {lat: number, lng: number}, loc2: {lat: number, lng: number}): number => {
    const R = 6371e3;
    const φ1 = loc1.lat * Math.PI/180;
    const φ2 = loc2.lat * Math.PI/180;
    const Δφ = (loc2.lat-loc1.lat) * Math.PI/180;
    const Δλ = (loc2.lng-loc1.lng) * Math.PI/180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c;
  };

  if (!currentLocation) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Loading map...</ThemedText>
      </ThemedView>
    );
  }

  // Web fallback when maps aren't available
  if (Platform.OS === 'web' || !MapView || !Marker) {
    return (
      <ThemedView style={styles.container}>
        <ThemedView style={styles.overlay}>
          <ThemedText type="title">🗺️ Treasure Map</ThemedText>
          <ThemedText style={styles.text}>
            Interactive maps are only available on mobile devices.{'\n'}
            Use the mobile app to view treasure locations on a map.
          </ThemedText>
          
          <ThemedText type="subtitle" style={{ marginTop: 20 }}>Current Location:</ThemedText>
          <ThemedText style={styles.text}>
            Lat: {currentLocation.lat.toFixed(6)}{'\n'}
            Lng: {currentLocation.lng.toFixed(6)}
          </ThemedText>

          <ThemedText type="subtitle" style={{ marginTop: 20 }}>Available Treasures ({treasures.length}):</ThemedText>
          {treasures.map((treasure, index) => {
            const distance = calculateDistance(currentLocation, treasure.location);
            const isNearby = distance <= 50;
            
            return (
              <ThemedView key={treasure.id} style={[styles.treasureCard, isNearby && styles.nearbyTreasure]}>
                <ThemedText style={styles.clues}>"{treasure.clues}"</ThemedText>
                <ThemedText style={styles.amount}>💰 {treasure.amount} STX</ThemedText>
                <ThemedText style={styles.distance}>
                  📍 {Math.round(distance)}m away {isNearby ? "✅" : "🔴"}
                </ThemedText>
                <ThemedText style={styles.coords}>
                  {treasure.location.lat.toFixed(4)}, {treasure.location.lng.toFixed(4)}
                </ThemedText>
              </ThemedView>
            );
          })}
        </ThemedView>
      </ThemedView>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: currentLocation.lat,
          longitude: currentLocation.lng,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        showsUserLocation={true}
        showsMyLocationButton={true}
      >
        {/* Current location marker */}
        <Marker
          coordinate={{
            latitude: currentLocation.lat,
            longitude: currentLocation.lng,
          }}
          title="You are here"
          pinColor="blue"
        />

        {/* Treasure markers */}
        {treasures.map((treasure) => {
          const distance = calculateDistance(currentLocation, treasure.location);
          const isNearby = distance <= 50;
          
          return (
            <Marker
              key={treasure.id}
              coordinate={{
                latitude: treasure.location.lat,
                longitude: treasure.location.lng,
              }}
              title={`💰 ${treasure.amount} STX`}
              description={`"${treasure.clues}" - ${Math.round(distance)}m away`}
              pinColor={isNearby ? "green" : "red"}
            />
          );
        })}
      </MapView>

      <ThemedView style={styles.overlay}>
        <ThemedText type="subtitle">🗺️ Treasure Map</ThemedText>
        <ThemedText style={styles.text}>
          📍 Blue pin: Your location{'\n'}
          🔴 Red pins: Treasures (too far){'\n'}
          🟢 Green pins: Treasures (within 50m){'\n'}
          Total treasures: {treasures.length}
        </ThemedText>
      </ThemedView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#333',
  },
  text: {
    lineHeight: 18,
    fontSize: 12,
  },
  treasureCard: {
    marginTop: 10,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#f9f9f9',
  },
  nearbyTreasure: {
    borderColor: '#4CAF50',
    backgroundColor: '#e8f5e8',
  },
  clues: {
    fontStyle: 'italic',
    marginVertical: 4,
    color: '#666',
  },
  amount: {
    fontWeight: 'bold',
    fontSize: 14,
    color: '#ff6b35',
  },
  distance: {
    marginVertical: 3,
    fontWeight: '600',
    fontSize: 12,
  },
  coords: {
    fontSize: 10,
    color: '#999',
  },
});
