#!/usr/bin/env node

/**
 * Demo script for Stacks Treasure Hunt
 * This script can be used to create sample treasures for testing
 */

const treasures = [
  {
    id: "demo-treasure-1",
    location: {
      lat: 37.7749,  // San Francisco
      lng: -122.4194
    },
    clues: "Where sea lions gather and tourists flock, near the famous pier with seafood to stock.",
    amount: 5.0,
    hiderAddress: "ST1DEMO123...",
    recipientAddress: "ST1ESCROW456..."
  },
  {
    id: "demo-treasure-2", 
    location: {
      lat: 40.7484,  // New York - Times Square
      lng: -73.9857
    },
    clues: "Bright lights and billboards galore, where the ball drops and tourists roar.",
    amount: 2.5,
    hiderAddress: "ST1DEMO789...",
    recipientAddress: "ST1ESCROW456..."
  },
  {
    id: "demo-treasure-3",
    location: {
      lat: 51.5074,  // London - Big Ben
      lng: -0.1278
    },
    clues: "Elizabeth's tower chimes the hour, near the Thames with Gothic power.",
    amount: 10.0,
    hiderAddress: "ST1DEMO999...",
    recipientAddress: "ST1ESCROW456..."
  }
];

console.log("🏴‍☠️ Stacks Treasure Hunt - Demo Treasures");
console.log("===========================================");
console.log("");
console.log("Copy the following JSON and manually add to expo-secure-store");
console.log("Key: 'treasures'");
console.log("Value:");
console.log(JSON.stringify(treasures, null, 2));
console.log("");
console.log("Or use this command in the app:");
console.log(`SecureStore.setItemAsync("treasures", '${JSON.stringify(treasures)}');`);
