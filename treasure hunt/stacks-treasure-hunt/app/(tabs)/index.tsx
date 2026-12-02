import React, { useState, useEffect } from 'react';
import { Platform, StyleSheet, Alert, ScrollView, Button } from 'react-native';
import { router } from 'expo-router';
import {
  makeSTXTokenTransfer,
  broadcastTransaction,
} from "@stacks/transactions";
import { 
  generateSecretKey, 
  generateWallet,
  getStxAddress 
} from "@stacks/wallet-sdk";
import { 
  STACKS_TESTNET, 
  TransactionVersion 
} from "@stacks/network";
import * as SecureStore from "expo-secure-store";
import * as Location from "expo-location";

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';

interface Treasure {
  id: string;
  location: {
    lat: number;
    lng: number;
  };
  clues: string;
  amount: number;
  txId?: string;
  stacked?: boolean;
  hiderAddress: string;
}

export default function HomeScreen() {
  const [wallet, setWallet] = useState<any>(null);
  const [address, setAddress] = useState("");
  const [balance, setBalance] = useState(0);
  const [mnemonic, setMnemonic] = useState("Press button to generate wallet");
  const [log, setLog] = useState("");
  const [treasures, setTreasures] = useState<Treasure[]>([]);
  const [currentLocation, setCurrentLocation] = useState<{lat: number, lng: number} | null>(null);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    // Request location permissions
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Location permission is required for treasure hunting!');
      return;
    }

    // Try to restore existing wallet
    try {
      const storedMnemonic = await SecureStore.getItemAsync("mnemonic");
      if (storedMnemonic) {
        await restoreWallet(storedMnemonic);
      }
    } catch (error) {
      console.log("No existing wallet found");
    }

    // Get current location
    await getCurrentLocation();
  };

  const getCurrentLocation = async () => {
    try {
      const { coords } = await Location.getCurrentPositionAsync({ 
        accuracy: Location.Accuracy.High 
      });
      setCurrentLocation({ lat: coords.latitude, lng: coords.longitude });
      setLog("Location updated ✓");
    } catch (error: any) {
      setLog(`Location error: ${error?.message || 'Unknown error'}`);
    }
  };

  const generateNewWallet = async () => {
    try {
      // Generate a new seed phrase
      const newMnemonic = generateSecretKey();
      setMnemonic(newMnemonic);

      // Create wallet from seed phrase
      const newWallet = await generateWallet({
        secretKey: newMnemonic,
        password: "",
      });
      setWallet(newWallet);

      // Get address for testnet
      const walletAddress = getStxAddress(newWallet.accounts[0], 'testnet');
      setAddress(walletAddress);

      // Securely store mnemonic
      await SecureStore.setItemAsync("mnemonic", newMnemonic);

      // Check balance
      await checkBalance(walletAddress);

      setLog("Wallet generated successfully ✓");
    } catch (error: any) {
      setLog(`Error generating wallet: ${error?.message || 'Unknown error'}`);
    }
  };

  const restoreWallet = async (storedMnemonic: string) => {
    try {
      setMnemonic(storedMnemonic);

      const restoredWallet = await generateWallet({
        secretKey: storedMnemonic,
        password: "",
      });
      setWallet(restoredWallet);

      const walletAddress = getStxAddress(restoredWallet.accounts[0], 'testnet');
      setAddress(walletAddress);

      await checkBalance(walletAddress);
      setLog("Wallet restored successfully ✓");
    } catch (error: any) {
      setLog(`Error restoring wallet: ${error?.message || 'Unknown error'}`);
    }
  };

  const checkBalance = async (addr: string) => {
    try {
      const apiUrl = `https://api.testnet.hiro.so/extended/v1/address/${addr}/balances`;
      const response = await fetch(apiUrl);
      const data = await response.json();
      
      if (data.stx && data.stx.balance) {
        const balanceInMicrostx = parseInt(data.stx.balance);
        const balanceInStx = balanceInMicrostx / 1000000;
        setBalance(balanceInStx);
        setLog(`Balance: ${balanceInStx} STX ✓`);
      } else {
        setBalance(0);
        setLog("Balance: 0 STX ✓");
      }
    } catch (error: any) {
      setLog(`Error checking balance: ${error?.message || 'Unknown error'}`);
      setBalance(0);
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

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.content}>
        <ThemedText type="title" style={styles.title}>🏴‍☠️ Stacks Treasure Hunt</ThemedText>
        
        <ThemedView style={styles.section}>
          <ThemedText type="subtitle">Wallet Status</ThemedText>
          {!wallet ? (
            <ThemedView>
              <ThemedText style={styles.text}>No wallet found. Generate one to start treasure hunting!</ThemedText>
              <Button title="Generate Wallet" onPress={generateNewWallet} />
            </ThemedView>
          ) : (
            <ThemedView>
              <ThemedText style={styles.text}>Address: {address.substring(0, 10)}...{address.substring(address.length - 10)}</ThemedText>
              <ThemedText style={styles.text}>Balance: {balance} STX</ThemedText>
              <Button title="Refresh Balance" onPress={() => checkBalance(address)} />
            </ThemedView>
          )}
        </ThemedView>

        {currentLocation && (
          <ThemedView style={styles.section}>
            <ThemedText type="subtitle">Current Location</ThemedText>
            <ThemedText style={styles.text}>
              Lat: {currentLocation.lat.toFixed(6)}, Lng: {currentLocation.lng.toFixed(6)}
            </ThemedText>
            <Button title="Update Location" onPress={getCurrentLocation} />
          </ThemedView>
        )}

        {wallet && (
          <ThemedView style={styles.section}>
            <ThemedText type="subtitle">Treasure Actions</ThemedText>
            <ThemedView style={styles.buttonContainer}>
              <Button 
                title="🗝️ Hide Treasure" 
                onPress={() => router.push('/hide')}
              />
              <Button 
                title="🔍 Find Treasure" 
                onPress={() => router.push('/find')}
              />
            </ThemedView>
          </ThemedView>
        )}

        {log && (
          <ThemedView style={styles.section}>
            <ThemedText type="subtitle">Status</ThemedText>
            <ThemedText style={styles.log}>{log}</ThemedText>
          </ThemedView>
        )}

        <ThemedView style={styles.section}>
          <ThemedText type="subtitle">Instructions</ThemedText>
          <ThemedText style={styles.text}>
            1. Generate a wallet to get started{'\n'}
            2. Get some testnet STX from a faucet{'\n'}
            3. Hide treasures by locking STX at your location{'\n'}
            4. Find treasures by going to their locations{'\n'}
            5. Claim rewards when you're within 50m!
          </ThemedText>
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText type="subtitle">Get Testnet STX</ThemedText>
          <ThemedText style={styles.text}>
            Visit the Stacks testnet faucet to get free STX for testing:{'\n'}
            https://explorer.hiro.so/sandbox/faucet?chain=testnet
          </ThemedText>
        </ThemedView>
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
  log: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    backgroundColor: '#f0f0f0',
    padding: 10,
    borderRadius: 5,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    gap: 10,
  },
});
