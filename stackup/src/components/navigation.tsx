"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { GlobalSearch } from "@/components/search/global-search"
import { useStacksWallet } from "@/components/auth/swp"
import { useState, useEffect } from "react"
import { User, Settings, LogOut, BarChart3, Copy, Wallet } from "lucide-react"
import { toast } from "react-hot-toast"

export function Navigation() {
  const [activeTab, setActiveTab] = useState("bounties")
  const { selectedAddress, isWalletConnected, connectWallet, disconnectWallet } = useStacksWallet()
  const [stxBalance, setStxBalance] = useState<string>("0 STX")
  
  console.log('🔍 Navigation Debug Info:', {
    isConnected: isWalletConnected,
    userAddress: selectedAddress,
    isLoading: false
  })
  
  // Get STX balance when connected
  useEffect(() => {
    console.log('💳 useEffect triggered - isConnected:', isWalletConnected, 'userAddress:', selectedAddress)
    if (isWalletConnected && selectedAddress) {
      // Fetch STX balance from Stacks API
      fetch(`https://api.testnet.hiro.so/extended/v1/address/${selectedAddress}/stx`)
        .then(response => response.json())
        .then(data => {
          const balance = parseFloat(data.balance) / 1000000; // Convert from microSTX
          setStxBalance(`${balance.toFixed(2)} STX`);
        })
        .catch(error => {
          console.error('Error fetching STX balance:', error);
          setStxBalance("0 STX");
        });
    } else {
      setStxBalance("0 STX");
    }
  }, [isWalletConnected, selectedAddress])

  const navItems = [
    { id: "bounties", label: "Bounties", href: "/bounties" },
    { id: "projects", label: "Projects", href: "/projects" },
    { id: "grants", label: "Grants", href: "/grants" },
    { id: "ideas", label: "Ideas", href: "/ideas" },
  ]

  const copyAddress = () => {
    if (selectedAddress) {
      navigator.clipboard.writeText(selectedAddress)
      toast.success('Address copied to clipboard!', {
        duration: 2000,
        style: {
          border: '1px solid #fc6431',
          padding: '16px',
          color: '#fc6431',
        },
        iconTheme: {
          primary: '#fc6431',
          secondary: '#FFFAEE',
        },
      })
    }
  }

  const handleConnectWallet = async () => {
    console.log('🔗 Connect wallet button clicked!')
    try {
      await connectWallet()
      console.log('✅ Wallet connection successful!')
      toast.success('Wallet connected successfully!', {
        duration: 3000,
        style: {
          border: '1px solid #10B981',
          padding: '16px',
          color: '#10B981',
        },
      })
    } catch (error) {
      console.error('❌ Wallet connection failed:', error)
      toast.error('Failed to connect wallet', {
        duration: 3000,
        style: {
          border: '1px solid #EF4444',
          padding: '16px',
          color: '#EF4444',
        },
      })
    }
  }

  const handleDisconnectWallet = () => {
    disconnectWallet()
    toast.success('Wallet disconnected', {
      duration: 2000,
      style: {
        border: '1px solid #6B7280',
        padding: '16px',
        color: '#6B7280',
      },
    })
  }

  const formatAddress = (address: string) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  const getAvatarInitials = () => {
    // Since we don't have userData with profile info in new provider, 
    // just use the address prefix for now
    return selectedAddress ? selectedAddress.slice(0, 2).toUpperCase() : 'SU'
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="container flex h-16 items-center justify-between px-4 mx-auto max-w-7xl">
        {/* Logo and Brand */}
        <Link href="/" className="flex items-center space-x-2">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-[#fc6431] rounded-lg flex items-center justify-center shadow-md">
<img src="./logo.png" alt=""  />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-lg leading-none text-gray-900">StackUp</span>
              <span className="text-xs text-gray-500 leading-none">Ecosystem Boost</span>
            </div>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center space-x-1">
          {navItems.map((item) => (
            <Link key={item.id} href={item.href}>
              <Button
                variant={activeTab === item.id ? "default" : "ghost"}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === item.id
                    ? "bg-[#fc6431] text-white hover:bg-[#e55a2b]"
                    : "text-gray-600 hover:text-[#fc6431] hover:bg-orange-50"
                }`}
                onClick={() => setActiveTab(item.id)}
              >
                {item.label}
              </Button>
            </Link>
          ))}
        </nav>

        <div className="flex items-center space-x-4">
          <div className="hidden lg:block">
            <GlobalSearch />
          </div>

          <div className="flex items-center space-x-3">
            {isWalletConnected && selectedAddress ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <div className="flex items-center space-x-2 cursor-pointer p-2 rounded-lg hover:bg-gray-50 transition-colors">
                    <Avatar className="h-8 w-8 border border-gray-200">
                      <AvatarImage src="" alt="Profile" />
                      <AvatarFallback className="bg-gradient-to-br from-[#fc6431] to-[#e55a2b] text-white font-medium text-sm">
                        {getAvatarInitials()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="hidden sm:flex flex-col">
                      <span className="text-sm font-medium text-gray-900">
                        {formatAddress(selectedAddress)}
                      </span>
                      <span className="text-xs text-gray-500">{stxBalance}</span>
                    </div>
                  </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-80" align="end">
                  <DropdownMenuLabel className="p-0">
                    <div className="flex items-start space-x-3 p-4">
                      <Avatar className="h-12 w-12 border-2 border-gray-100">
                        <AvatarImage src="" alt="Profile" />
                        <AvatarFallback className="bg-gradient-to-br from-[#fc6431] to-[#e55a2b] text-white font-semibold">
                          {getAvatarInitials()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="font-medium text-sm text-gray-900 truncate">
                            {formatAddress(selectedAddress)}
                          </span>
                          <button
                            onClick={copyAddress}
                            className="p-1 hover:bg-gray-100 rounded transition-colors text-gray-400 hover:text-gray-600"
                            title="Copy address"
                          >
                            📋
                          </button>
                        </div>
                        <div className="flex items-center space-x-1 pt-1">
                          <Badge variant="secondary" className="text-xs bg-[#fc6431]/10 text-[#fc6431] px-2 py-0.5">
                            💰 {stxBalance}
                          </Badge>
                          <Badge variant="secondary" className="text-xs bg-green-100 text-green-600 px-2 py-0.5">
                            🟢 Connected
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard">
                        <BarChart3 className="mr-2 h-4 w-4" />
                        <span>Dashboard</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/profile">
                        <User className="mr-2 h-4 w-4" />
                        <span>Profile</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/settings">
                        <Settings className="mr-2 h-4 w-4" />
                        <span>Settings</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={copyAddress}>
                      <Copy className="mr-2 h-4 w-4" />
                      <span>Copy Address</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleDisconnectWallet}>
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Disconnect</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button 
                onClick={handleConnectWallet}
                className="bg-[#fc6431] text-white hover:bg-[#e55a2b] transition-all duration-200"
              >
                <Wallet className="mr-2 h-4 w-4" />
                Connect Wallet
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
