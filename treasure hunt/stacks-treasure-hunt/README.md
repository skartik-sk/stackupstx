# 🏴‍☠️ Stacks Treasure Hunt

A geo-based treasure hunt mobile app built with Expo and React Native, integrated with Stacks.js for blockchain functionality. Players can "hide" treasures by locking STX tokens at real-world GPS locations and let others "find" them by physically going to those locations.

## 🚀 Key Features

- **📱 Mobile GPS Integration**: Uses phone GPS to verify proximity (within 50m radius) for claiming treasures
- **🔗 Stacks Blockchain**: Hide and claim STX tokens on the Stacks testnet
- **🗺️ Interactive Map**: View all treasures on a map with distance indicators
- **🔐 Secure Wallet**: Generate and securely store wallets using Expo SecureStore
- **🎯 Location-Based Claims**: Only claim treasures when physically near the location

## 🏗️ Architecture

### Core Components

1. **Wallet Integration** (`app/(tabs)/index.tsx`)
   - Generate/restore HD wallets using Stacks.js
   - Secure mnemonic storage with expo-secure-store
   - Balance checking via Stacks API

2. **Hide Treasure** (`app/(tabs)/hide.tsx`)
   - Lock STX tokens at current GPS location
   - Add clues for treasure hunters
   - Broadcast transactions to Stacks testnet

3. **Find Treasure** (`app/(tabs)/find.tsx`)
   - Browse available treasures
   - Distance calculation using Haversine formula
   - Claim rewards when within 50m of treasure location

4. **Treasure Map** (`app/(tabs)/map.tsx`)
   - Interactive map showing all treasures
   - Visual indicators for nearby vs distant treasures
   - Real-time location tracking

## 🛠️ Technical Stack

- **Frontend**: Expo / React Native
- **Blockchain**: Stacks.js SDK
- **Location**: expo-location
- **Maps**: react-native-maps
- **Storage**: expo-secure-store
- **Network**: Stacks Testnet

## 📦 Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd stacks-treasure-hunt
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Scan the QR code with Expo Go app (iOS/Android) or press 'w' for web

## 🎮 How to Play

### For Treasure Hiders:

1. **Generate Wallet**: Create a new wallet or restore existing one
2. **Get Testnet STX**: Visit [Stacks Testnet Faucet](https://explorer.hiro.so/sandbox/faucet?chain=testnet)
3. **Hide Treasure**: 
   - Go to "Hide" tab
   - Enter amount of STX to hide
   - Write creative clues for treasure hunters
   - Confirm location and broadcast transaction
4. **Share Clues**: Share your clues with other players

### For Treasure Hunters:

1. **Generate Wallet**: Create a wallet to receive claimed treasures
2. **Find Treasures**: 
   - Browse available treasures in "Find" tab
   - Read clues to figure out locations
   - Use the "Map" tab to see treasure locations
3. **Claim Rewards**:
   - Navigate to treasure location using clues
   - Get within 50 meters of the treasure
   - Tap "Claim Treasure" to receive STX

## 🔧 Configuration

### Environment Setup

The app uses Stacks testnet by default. Key configurations:

- **Network**: Stacks Testnet
- **Claim Radius**: 50 meters
- **Storage**: Local secure storage for wallets and treasures

### Polyfills

The app includes necessary polyfills for React Native compatibility:
- Buffer, process, crypto APIs
- Text encoding/decoding
- Cryptographic functions

## 🏁 Current Implementation Status

### ✅ Completed Features

- [x] Expo project setup with Stacks.js polyfills
- [x] Wallet generation and restoration
- [x] GPS location integration
- [x] Hide treasure functionality
- [x] Find treasure with distance calculation
- [x] Interactive map view
- [x] Secure storage for wallets and treasures
- [x] Basic transaction broadcasting

### 🚧 Simplified for 24h Build

- **Escrow**: Uses hardcoded address instead of smart contract
- **Storage**: Local storage instead of decentralized backend
- **Stacking**: Direct transfers instead of PoX stacking for yield

### 🔮 Future Enhancements

- [ ] Smart contract for treasure escrow
- [ ] IPFS storage for treasure data
- [ ] PoX stacking integration for yield while hidden
- [ ] QR code sharing for treasure clues
- [ ] Push notifications
- [ ] Leaderboards and achievements
- [ ] Multi-token support (not just STX)

## 🚨 Security Considerations

- **Private Keys**: Stored securely using expo-secure-store
- **Testnet Only**: Uses Stacks testnet to avoid real funds
- **GPS Verification**: Claims require physical proximity
- **Transaction Signing**: All transactions signed locally

## 🧪 Testing

### Test Flow

1. Generate a wallet
2. Get testnet STX from faucet
3. Hide a treasure at current location
4. Check map view for treasure markers
5. Navigate to treasure location
6. Claim treasure when within range

### Demo Locations

For testing, try hiding treasures at recognizable locations like:
- Coffee shops
- Parks
- Landmarks
- University campuses

## 📚 Documentation References

- [Stacks.js React Native Integration](https://docs.hiro.so/en/reference/stacks.js/react-native-integration)
- [Stacks.js Documentation](https://docs.hiro.so/en/reference/stacks.js)
- [Stacks Testnet Explorer](https://explorer.hiro.so/?chain=testnet)

## 🤝 Contributing

This is a 24-hour hackathon project demonstrating the potential of blockchain + mobile + GPS integration. Contributions welcome for turning this into a production-ready application!

## 📄 License

MIT License - see LICENSE file for details

---

**Built with ❤️ for the Stacks ecosystem**