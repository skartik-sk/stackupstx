import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, Alert, TextInput, Button } from 'react-native';
import {
  makeSTXTokenTransfer,
  broadcastTransaction,
  AnchorMode,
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

interface TreasureData {
  id: string;
  location: {
    lat: number;
    lng: number;
  };
  clues: string;
  amount: number;
  hiderAddress: string;
  recipientAddress: string; // Treasure escrow address
}

export default function HideTreasureScreen() {
  const [wallet, setWallet] = useState<any>(null);
  const [address, setAddress] = useState("");
  const [currentLocation, setCurrentLocation] = useState<{lat: number, lng: number} | null>(null);
  const [amount, setAmount] = useState("");
  const [clues, setClues] = useState("");
  const [log, setLog] = useState("");
  const [isHiding, setIsHiding] = useState(false);

  // Hardcoded treasure escrow address for simplicity - in production this would be a smart contract
  const TREASURE_ESCROW_ADDRESS = "ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM";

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

  const hideTreasure = async () => {
    if (!wallet || !currentLocation) {
      Alert.alert("Error", "Wallet or location not available");
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }

    if (!clues.trim()) {
      Alert.alert("Error", "Please enter clues for the treasure");
      return;
    }

    setIsHiding(true);
    try {
      // Convert STX to microSTX
      const amountInMicroStx = Math.floor(parseFloat(amount) * 1000000);

      // Create the STX transfer transaction
      const txOptions = {
        recipient: TREASURE_ESCROW_ADDRESS,
        amount: amountInMicroStx,
        senderKey: wallet.accounts[0].stxPrivateKey,
        network: STACKS_TESTNET,
        anchorMode: AnchorMode.Any,
        memo: `Treasure: ${clues.substring(0, 30)}...`, // Include clues in memo
      };

      setLog("Creating transaction...");
      const transaction = await makeSTXTokenTransfer(txOptions);

      setLog("Broadcasting transaction...");
      const result = await broadcastTransaction({ 
        transaction, 
        network: STACKS_TESTNET 
      });

      if ('error' in result) {
        throw new Error(result.error);
      }

      // Create treasure data
      const treasureData: TreasureData = {
        id: result.txid,
        location: currentLocation,
        clues: clues,
        amount: parseFloat(amount),
        hiderAddress: address,
        recipientAddress: TREASURE_ESCROW_ADDRESS,
      };

      // Store treasure locally (in production, this would go to a backend/IPFS)
      const existingTreasures = await SecureStore.getItemAsync("treasures") || "[]";
      const treasures = JSON.parse(existingTreasures);
      treasures.push(treasureData);
      await SecureStore.setItemAsync("treasures", JSON.stringify(treasures));

      setLog(`Treasure hidden successfully! 🏴‍☠️\nTX ID: ${result.txid}\nAmount: ${amount} STX\nLocation: ${currentLocation.lat.toFixed(6)}, ${currentLocation.lng.toFixed(6)}`);

      // Reset form
      setAmount("");
      setClues("");

      Alert.alert(
        "Treasure Hidden! 🏴‍☠️", 
        `Your treasure of ${amount} STX has been hidden at your current location!\n\nShare these clues with other treasure hunters:\n\n"${clues}"\n\nTransaction: ${result.txid}`,
        [{ text: "OK" }]
      );

    } catch (error: any) {
      setLog(`Error hiding treasure: ${error?.message || 'Unknown error'}`);
      Alert.alert("Error", `Failed to hide treasure: ${error?.message || 'Unknown error'}`);
    } finally {
      setIsHiding(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.content}>
        <ThemedText type="title" style={styles.title}>🗝️ Hide Treasure</ThemedText>
        
        {!wallet ? (
          <ThemedView style={styles.section}>
            <ThemedText>No wallet found. Please go back and generate a wallet first.</ThemedText>
          </ThemedView>
        ) : (
          <>
            <ThemedView style={styles.section}>
              <ThemedText type="subtitle">Your Location</ThemedText>
              {currentLocation ? (
                <ThemedView>
                  <ThemedText style={styles.text}>
                    Lat: {currentLocation.lat.toFixed(6)}{'\n'}
                    Lng: {currentLocation.lng.toFixed(6)}
                  </ThemedText>
                  <Button title="Update Location" onPress={getCurrentLocation} />
                </ThemedView>
              ) : (
                <ThemedText>Getting location...</ThemedText>
              )}
            </ThemedView>

            <ThemedView style={styles.section}>
              <ThemedText type="subtitle">Treasure Details</ThemedText>
              
              <ThemedText style={styles.label}>Amount (STX):</ThemedText>
              <TextInput
                style={styles.input}
                value={amount}
                onChangeText={setAmount}
                placeholder="Enter amount in STX (e.g., 1.5)"
                keyboardType="numeric"
                editable={!isHiding}
              />

              <ThemedText style={styles.label}>Clues for Treasure Hunters:</ThemedText>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={clues}
                onChangeText={setClues}
                placeholder="Enter clues to help others find this treasure..."
                multiline
                numberOfLines={4}
                editable={!isHiding}
              />

              <Button 
                title={isHiding ? "Hiding Treasure..." : "Hide Treasure"}
                onPress={hideTreasure}
                disabled={isHiding || !currentLocation}
              />
            </ThemedView>

            <ThemedView style={styles.section}>
              <ThemedText type="subtitle">How It Works</ThemedText>
              <ThemedText style={styles.text}>
                1. Your STX will be sent to a treasure escrow address{'\n'}
                2. The treasure is associated with your current GPS location{'\n'}
                3. Other users can find it by coming within 50m of this location{'\n'}
                4. They can claim the STX by solving your clues{'\n'}
                5. The transaction is recorded on the Stacks blockchain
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
  label: {
    marginTop: 10,
    marginBottom: 5,
    fontWeight: 'bold',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 10,
    marginBottom: 10,
    backgroundColor: '#f9f9f9',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  log: {
    fontFamily: 'monospace',
    backgroundColor: '#f0f0f0',
    padding: 10,
    borderRadius: 5,
    fontSize: 12,
  },
});
