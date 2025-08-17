# Sticker Skins dApp

A Web3 dApp for Solana Seeker that allows users to collect, trade, and gift digital stickers as compressed NFTs. Built with Next.js 14, TypeScript, and Tailwind CSS.

## Features

- 🎁 **Pack Opening**: Open digital sticker packs to receive random stickers
- 🖼️ **Collection View**: View your complete sticker collection in Panini album style
- 🎯 **Gifting System**: Gift stickers to friends using Solana Pay QR codes
- 📱 **Mobile Optimized**: Responsive design for mobile and desktop
- ⚡ **Compressed NFTs**: Uses Metaplex Bubblegum for cost-effective NFT operations
- 🔗 **Wallet Integration**: Seamless integration with Solana wallets

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Blockchain**: Solana, Metaplex Bubblegum
- **Wallet**: Solana Wallet Adapter
- **Storage**: Irys/Arweave for decentralized metadata storage
- **Animations**: Framer Motion
- **State Management**: Zustand

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- A Solana wallet (Phantom, Solflare, etc.)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd sticker-skins-dapp
```

2. Install dependencies:
```bash
npm install
```

3. Copy environment variables:
```bash
cp .env.example .env.local
```

4. Update environment variables in `.env.local`:
```env
NEXT_PUBLIC_SOLANA_NETWORK=devnet
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
# Add other required variables...
```

### Development

Run the development server:

```bash
# Default (uses .env.local settings)
npm run dev

# Specific networks
npm run dev:devnet    # Force devnet
npm run dev:mainnet   # Force mainnet
npm run dev:localnet  # Force localnet
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking
- `npm run clean` - Clean build artifacts

## Project Structure

```
src/
├── app/                 # Next.js app router pages
├── components/          # React components
├── hooks/              # Custom React hooks
├── lib/                # Library configurations
├── stores/             # Zustand state stores
├── types/              # TypeScript type definitions
└── utils/              # Utility functions and constants
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SOLANA_NETWORK` | Solana network (mainnet-beta, devnet, testnet, localnet) | Yes |
| `NEXT_PUBLIC_SOLANA_RPC_URL` | Solana RPC endpoint URL | Yes |
| `NEXT_PUBLIC_MERKLE_TREE_ADDRESS` | Metaplex Bubblegum merkle tree address | No |
| `NEXT_PUBLIC_COLLECTION_MINT` | Collection mint address | No |
| `NEXT_PUBLIC_IRYS_NODE` | Irys node URL for storage | No |

## Development Roadmap

This project follows a spec-driven development approach. See the implementation tasks in `.kiro/specs/sticker-skins-dapp/tasks.md`.

### Current Status: ✅ Task 1 Complete
- [x] Project structure and dependencies setup
- [ ] Core TypeScript interfaces and types
- [ ] Wallet connection infrastructure
- [ ] Basic application layout and routing
- [ ] And more...

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

This project is licensed under the MIT License.
