"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useStacksWallet } from "@/components/auth/swp"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Copy } from "lucide-react"

export default function ProfilePage() {
  const { isWalletConnected, selectedAddress, connectWallet } = useStacksWallet()

  if (!isWalletConnected) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-3xl font-bold mb-4">Connect Your Wallet</h1>
          <p className="text-gray-600 mb-8">
            Please connect your wallet to view your profile and participate in the StackUp ecosystem.
          </p>
          <Button onClick={connectWallet} size="lg" className="bg-[#fc6431] hover:bg-[#e55a2b]">
            Connect Wallet
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border p-8 mb-8">
          <div className="flex flex-col md:flex-row gap-6">
            <Avatar className="w-24 h-24 mx-auto md:mx-0">
              <AvatarImage src="/default-avatar.png" alt="Profile" />
              <AvatarFallback className="bg-gradient-to-br from-[#fc6431] to-[#e55a2b] text-white text-2xl font-semibold">
                {selectedAddress ? selectedAddress.slice(0, 2).toUpperCase() : 'SU'}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 text-center md:text-left">
              <div className="mb-4">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Stacks User
                </h1>
                <p className="text-gray-600 mb-4">
                  Welcome to StackUp! Complete your profile to get started.
                </p>
                <p className="text-sm text-gray-500">
                  Member since {new Date().toLocaleDateString()}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 mb-4">
                <Badge variant="outline" className="flex items-center gap-1">
                  <Copy className="h-3 w-3" />
                  {selectedAddress}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Stacker Score</CardTitle>
              <Badge variant="secondary">🏆</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0</div>
              <p className="text-xs text-muted-foreground">Getting started</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Earned</CardTitle>
              <Badge variant="secondary">💰</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0 STX</div>
              <p className="text-xs text-muted-foreground">Start earning</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Projects Completed</CardTitle>
              <Badge variant="secondary">✅</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0</div>
              <p className="text-xs text-muted-foreground">Ready to build</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Reputation</CardTitle>
              <Badge variant="secondary">⭐</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0</div>
              <p className="text-xs text-muted-foreground">Build your rep</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Create Opportunities</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/create/bounty">🎯 Create Bounty</Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/create/project">🚀 Submit Project</Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/create/grant">💡 Apply for Grant</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Explore Opportunities</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/bounties">🎯 Browse Bounties</Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/projects">🚀 View Projects</Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/grants">💰 Explore Grants</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Community</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/ideas">💡 Share Ideas</Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/help">❓ Get Help</Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/dashboard">📊 Dashboard</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
