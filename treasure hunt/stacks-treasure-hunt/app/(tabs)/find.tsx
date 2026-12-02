import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, Alert, Button, FlatList } from 'react-native';
import {
  makeSTXTokenTransfer,
  broadcastTransaction,
  AnchorMode,
} from "@stacks/transactions";
import { 
  generateWallet,
  getStxAddress 
} from "@stacks/wallet-sdk";
import { STACKS_TESTNET } from "@stacks/network";
import * as SecureStore from "expo-secure-store";
import * as Location from "expo-location";

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';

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

export default function FindTreasureScreen() {
  const [wallet, setWallet] = useState<any>(null);
  const [address, setAddress] = useState("");
  const [currentLocation, setCurrentLocation] = useState<{lat: number, lng: number} | null>(null);
  const [treasures, setTreasures] = useState<TreasureData[]>([]);
  const [log, setLog] = useState("");
  const [isClaiming, setIsClaiming] = useState(false);

  useEffect(() => {
    initializeScreen();
  }, []);

  const initializeScreen = async () => {
    // Restore wallet
    try {
      const storedMnemonic = await SecureStore.getItemAsync("mnemonic");
      if (storedMnemonic) {
        await restoreWallet(storedMnemonic);
      } else {
        setLog("No wallet found! Please generate one first.");
        return;
      }
    } catch (error) {
      setLog("Error loading wallet");
      return;
    }

    // Get current location
    await getCurrentLocation();
    
    // Load treasures
    await loadTreasures();
  };

  const restoreWallet = async (storedMnemonic: string) => {
    try {
      const restoredWallet = await generateWallet({
        secretKey: storedMnemonic,
        password: "",
      });
      setWallet(restoredWallet);

      const walletAddress = getStxAddress(restoredWallet.accounts[0], 'testnet');
      setAddress(walletAddress);
      setLog("Wallet loaded successfully ✓");
    } catch (error: any) {
      setLog(`Error restoring wallet: ${error?.message || 'Unknown error'}`);
    }
  };

  const getCurrentLocation = async () => {
    try {
      const { coords } = await Location.getCurrentPositionAsync({ 
        accuracy: Location.Accuracy.High 
      });
      setCurrentLocation({ lat: coords.latitude, lng: coords.longitude });
      setLog(log => log + " | Location updated ✓");
    } catch (error: any) {
      setLog(`Location error: ${error?.message || 'Unknown error'}`);
    }
  };

  const loadTreasures = async () => {
    try {
      const storedTreasures = await SecureStore.getItemAsync("treasures");
      if (storedTreasures) {
        const treasureList = JSON.parse(storedTreasures);
        setTreasures(treasureList);
        setLog(log => log + ` | Found ${treasureList.length} treasures`);
      } else {
        setTreasures([]);
        setLog(log => log + " | No treasures found");
      }
    } catch (error: any) {
      setLog(`Error loading treasures: ${error?.message || 'Unknown error'}`);
    }
  };

  const calculateDistance = (loc1: {lat: number, lng: number}, loc2: {lat: number, lng: number}): number => {
    // Haversine formula to calculate distance between two points
    const R = 6371e3; // Earth's radius in meters
    const φ1 = loc1.lat * Math.PI/180;
    const φ2 = loc2.lat * Math.PI/180;
    const Δφ = (loc2.lat-loc1.lat) * Math.PI/180;
    const Δλ = (loc2.lng-loc1.lng) * Math.PI/180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c; // Distance in meters
  };

  const claimTreasure = async (treasure: TreasureData) => {
    if (!wallet || !currentLocation) {
      Alert.alert("Error", "Wallet or location not available");
      return;
    }

    const distance = calculateDistance(currentLocation, treasure.location);
    
    if (distance > 50) {
      Alert.alert(
        "Too Far Away! 📍", 
        `You need to be within 50 meters of the treasure location to claim it.\n\nYou are currently ${Math.round(distance)} meters away.\n\nGet closer and try again!`
      );
      return;
    }

    // Show clues and ask for confirmation
    Alert.alert(
      "Treasure Found! 🏴‍☠️",
      `You're within range of this treasure!\n\nClues: "${treasure.clues}"\n\nAmount: ${treasure.amount} STX\n\nClaim this treasure?`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Claim Treasure", onPress: () => performClaim(treasure) }
      ]
    );
  };

  const performClaim = async (treasure: TreasureData) => {
    setIsClaiming(true);
    try {
      // In a real implementation, this would transfer from the escrow contract to the finder
      // For now, we'll simulate by transferring from escrow to finder
      // This would require the escrow contract to allow claims based on GPS verification
      
      setLog(`Claiming treasure ${treasure.id}...`);
      
      // Create a transaction to transfer from treasure escrow to current user
      // Note: This is simplified - in production you'd have a smart contract that validates the claim
      const txOptions = {
        recipient: address,
        amount: Math.floor(treasure.amount * 1000000), // Convert to microSTX
        senderKey: wallet.accounts[0].stxPrivateKey, // This would be the escrow contract key in production
        network: STACKS_TESTNET,
        anchorMode: AnchorMode.Any,
        memo: `Claimed treasure: ${treasure.id}`,
      };

      const transaction = await makeSTXTokenTransfer(txOptions);
      const result = await broadcastTransaction({ 
        transaction, 
        network: STACKS_TESTNET 
      });

      // Remove treasure from available list
      const updatedTreasures = treasures.filter(t => t.id !== treasure.id);
      setTreasures(updatedTreasures);
      await SecureStore.setItemAsync("treasures", JSON.stringify(updatedTreasures));

      setLog(`Treasure claimed successfully! 🎉\nTX ID: ${result.txid}`);

      Alert.alert(
        "Treasure Claimed! 🎉", 
        `Congratulations! You have successfully claimed ${treasure.amount} STX!\n\nTransaction: ${result.txid}`,
        [{ text: "Awesome!" }]
      );

    } catch (error: any) {
      setLog(`Error claiming treasure: ${error?.message || 'Unknown error'}`);
      Alert.alert("Error", `Failed to claim treasure: ${error?.message || 'Unknown error'}`);
    } finally {
      setIsClaiming(false);
    }
  };

  const renderTreasure = ({ item }: { item: TreasureData }) => {
    const distance = currentLocation ? calculateDistance(currentLocation, item.location) : null;
    const isNearby = distance !== null && distance <= 50;
    const isOwn = item.hiderAddress === address;

    return (
      <ThemedView style={[styles.treasureCard, isNearby && styles.nearbyTreasure]}>
        <ThemedText type="subtitle">{isOwn ? "Your Hidden Treasure" : "Treasure"}</ThemedText>
        <ThemedText style={styles.clues}>"{item.clues}"</ThemedText>
        <ThemedText style={styles.amount}>💰 {item.amount} STX</ThemedText>
        
        {distance !== null && (
          <ThemedText style={styles.distance}>
            📍 {Math.round(distance)}m away {isNearby ? "✅" : ""}
          </ThemedText>
        )}

        {!isOwn && (
          <Button
            title={isNearby ? "Claim Treasure! 🏴‍☠️" : "Too Far Away"}
            onPress={() => claimTreasure(item)}
            disabled={!isNearby || isClaiming}
          />
        )}

        <ThemedText style={styles.treasureId}>ID: {item.id.substring(0, 8)}...</ThemedText>
      </ThemedView>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.content}>
        <ThemedText type="title" style={styles.title}>🔍 Find Treasure</ThemedText>
        
        {!wallet ? (
          <ThemedView style={styles.section}>
            <ThemedText>No wallet found. Please go back and generate a wallet first.</ThemedText>
          </ThemedView>
        ) : (
          <>
            {currentLocation && (
              <ThemedView style={styles.section}>
                <ThemedText type="subtitle">Your Location</ThemedText>
                <ThemedText style={styles.text}>
                  Lat: {currentLocation.lat.toFixed(6)}{'\n'}
                  Lng: {currentLocation.lng.toFixed(6)}
                </ThemedText>
                <Button title="Update Location" onPress={getCurrentLocation} />
              </ThemedView>
            )}

            <ThemedView style={styles.section}>
              <ThemedText type="subtitle">Available Treasures ({treasures.length})</ThemedText>
              <Button title="Refresh Treasures" onPress={loadTreasures} />
            </ThemedView>

            {treasures.length === 0 ? (
              <ThemedView style={styles.section}>
                <ThemedText style={styles.text}>
                  No treasures available yet.{'\n'}
                  Hide some treasures to see them appear here!
                </ThemedText>
              </ThemedView>
            ) : (
              <FlatList
                data={treasures}
                renderItem={renderTreasure}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
              />
            )}

            <ThemedView style={styles.section}>
              <ThemedText type="subtitle">How to Find Treasures</ThemedText>
              <ThemedText style={styles.text}>
                1. Look at the clues provided by treasure hiders{'\n'}
                2. Use the clues to figure out the location{'\n'}
                3. Get within 50 meters of the treasure location{'\n'}
                4. Tap "Claim Treasure" when you're close enough{'\n'}
                5. The STX will be transferred to your wallet!
              </ThemedText>
            </ThemedView>
          </>
        )}

        {log && (
          <ThemedView style={styles.section}>
            <ThemedText type="subtitle">Status</ThemedText>
            <ThemedText style={styles.log}>{log}</ThemedText>
          </ThemedView>
        )}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  title: {
    textAlign: 'center',
    marginBottom: 20,
  },
  section: {
    marginBottom: 20,
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#333',
  },
  text: {
    marginBottom: 10,
    lineHeight: 20,
  },
  treasureCard: {
    marginBottom: 15,
    padding: 15,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#666',
    backgroundColor: '#f9f9f9',
  },
  nearbyTreasure: {
    borderColor: '#4CAF50',
    backgroundColor: '#e8f5e8',
  },
  clues: {
    fontStyle: 'italic',
    marginVertical: 8,
    color: '#666',
  },
  amount: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#ff6b35',
  },
  distance: {
    marginVertical: 5,
    fontWeight: '600',
  },
  treasureId: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
  },
  log: {
    fontFamily: 'monospace',
    backgroundColor: '#f0f0f0',
    padding: 10,
    borderRadius: 5,
    fontSize: 12,
  },
});
