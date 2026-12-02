import { NextRequest, NextResponse } from 'next/server';

// Mock AI generation since we don't have API keys yet
const mockClarityContract = (contractName: string, prompt: string, contractType?: string) => {
  const templates = {
    'fungible-token': `
;; ${contractName} - Fungible Token Contract
;; A SIP-010 compliant fungible token

;; Token definition
(define-fungible-token ${contractName})

;; Constants
(define-constant contract-owner tx-sender)
(define-constant err-owner-only (err u100))
(define-constant err-not-token-owner (err u101))

;; Variables
(define-data-var token-name (string-ascii 32) "${contractName}")
(define-data-var token-symbol (string-ascii 10) "TKN")
(define-data-var token-uri (optional (string-utf8 256)) none)

;; SIP-010 Functions

(define-public (transfer (amount uint) (from principal) (to principal) (memo (optional (buff 34))))
  (begin
    (asserts! (or (is-eq tx-sender from) (is-eq contract-caller from)) err-not-token-owner)
    (ft-transfer? ${contractName} amount from to)
  )
)

(define-read-only (get-name)
  (ok (var-get token-name))
)

(define-read-only (get-symbol)
  (ok (var-get token-symbol))
)

(define-read-only (get-decimals)
  (ok u6)
)

(define-read-only (get-balance (who principal))
  (ok (ft-get-balance ${contractName} who))
)

(define-read-only (get-total-supply)
  (ok (ft-get-supply ${contractName}))
)

(define-read-only (get-token-uri)
  (ok (var-get token-uri))
)

;; Admin functions
(define-public (mint (amount uint) (to principal))
  (begin
    (asserts! (is-eq tx-sender contract-owner) err-owner-only)
    (ft-mint? ${contractName} amount to)
  )
)

(define-public (burn (amount uint))
  (begin
    (ft-burn? ${contractName} amount tx-sender)
  )
)

(define-public (set-token-uri (value (optional (string-utf8 256))))
  (begin
    (asserts! (is-eq tx-sender contract-owner) err-owner-only)
    (var-set token-uri value)
    (ok true)
  )
)
`,

    'nft': `
;; ${contractName} - NFT Collection
;; A SIP-009 compliant NFT contract

;; NFT definition
(define-non-fungible-token ${contractName} uint)

;; Constants
(define-constant contract-owner tx-sender)
(define-constant err-owner-only (err u100))
(define-constant err-token-id-failure (err u101))
(define-constant err-not-token-owner (err u102))

;; Variables
(define-data-var last-token-id uint u0)
(define-data-var token-uri (string-utf8 256) u"https://example.com/metadata/")

;; Maps
(define-map token-count principal uint)

;; SIP-009 Functions

(define-read-only (get-last-token-id)
  (ok (var-get last-token-id))
)

(define-read-only (get-token-uri (token-id uint))
  (ok (some (var-get token-uri)))
)

(define-read-only (get-owner (token-id uint))
  (ok (nft-get-owner? ${contractName} token-id))
)

(define-public (transfer (token-id uint) (sender principal) (recipient principal))
  (begin
    (asserts! (or (is-eq tx-sender sender) (is-eq contract-caller sender)) err-not-token-owner)
    (asserts! (is-eq (some sender) (nft-get-owner? ${contractName} token-id)) err-not-token-owner)
    (try! (nft-transfer? ${contractName} token-id sender recipient))
    (map-set token-count sender (- (get-balance-uint sender) u1))
    (map-set token-count recipient (+ (get-balance-uint recipient) u1))
    (ok true)
  )
)

;; Mint function
(define-public (mint (recipient principal))
  (let 
    (
      (token-id (+ (var-get last-token-id) u1))
    )
    (asserts! (is-eq tx-sender contract-owner) err-owner-only)
    (try! (nft-mint? ${contractName} token-id recipient))
    (var-set last-token-id token-id)
    (map-set token-count recipient (+ (get-balance-uint recipient) u1))
    (ok token-id)
  )
)

;; Helper functions
(define-read-only (get-balance-uint (account principal))
  (default-to u0 (map-get? token-count account))
)

(define-read-only (get-balance (account principal))
  (ok (get-balance-uint account))
)

(define-public (set-token-uri (new-uri (string-utf8 256)))
  (begin
    (asserts! (is-eq tx-sender contract-owner) err-owner-only)
    (var-set token-uri new-uri)
    (ok true)
  )
)
`,

    default: `
;; ${contractName} - Custom Smart Contract
;; Generated based on: ${prompt}

;; Constants
(define-constant contract-owner tx-sender)
(define-constant err-owner-only (err u100))
(define-constant err-invalid-params (err u101))

;; Data Variables
(define-data-var contract-active bool true)

;; Maps for data storage
(define-map user-data principal {
  balance: uint,
  active: bool
})

;; Main contract functions
(define-public (initialize)
  (begin
    (asserts! (is-eq tx-sender contract-owner) err-owner-only)
    (var-set contract-active true)
    (ok true)
  )
)

(define-read-only (get-contract-info)
  (ok {
    owner: contract-owner,
    active: (var-get contract-active)
  })
)

(define-read-only (get-user-data (user principal))
  (ok (map-get? user-data user))
)

(define-public (update-user-data (user principal) (balance uint))
  (begin
    (asserts! (is-eq tx-sender contract-owner) err-owner-only)
    (asserts! (> balance u0) err-invalid-params)
    (map-set user-data user {
      balance: balance,
      active: true
    })
    (ok true)
  )
)

(define-public (toggle-contract-status)
  (begin
    (asserts! (is-eq tx-sender contract-owner) err-owner-only)
    (var-set contract-active (not (var-get contract-active)))
    (ok (var-get contract-active))
  )
)
`
  };

  return templates[contractType as keyof typeof templates] || templates.default;
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, contractType, contractName } = body;

    if (!prompt || !contractName) {
      return NextResponse.json(
        { error: 'Prompt and contract name are required' },
        { status: 400 }
      );
    }

    // For now, we'll use mock generation since we don't have API keys configured
    // In production, this would call the AI service
    const result = mockClarityContract(contractName, prompt, contractType);

    return NextResponse.json({ 
      success: true,
      result: result.trim(),
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to generate contract', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}
