/* ============================================================
   PAARDARSH — app.js
   NGO Donation & Expenditure Transparency Platform
   INR Payments (Dummy Razorpay) + Ethereum Sepolia Blockchain Audit
   ============================================================ */

// ── Contract Constants ─────────────────────────────────────
// IMPORTANT: After deploying NGOTracker.sol on Ethereum Sepolia via Remix,
// paste your deployed contract address below.
const CONTRACT_ADDRESS = '0x67A098cF2e860a4f18d2eeB1cb2fB0053Bc6AA03'; // <-- PASTE YOUR DEPLOYED ADDRESS HERE

const CONTRACT_ABI = [
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true,  "internalType": "uint256", "name": "id",          "type": "uint256" },
      { "indexed": false, "internalType": "string",  "name": "ngoId",       "type": "string"  },
      { "indexed": false, "internalType": "uint256", "name": "amountInINR", "type": "uint256" },
      { "indexed": false, "internalType": "string",  "name": "category",    "type": "string"  },
      { "indexed": false, "internalType": "string",  "name": "receiptUrl",  "type": "string"  },
      { "indexed": false, "internalType": "uint256", "name": "timestamp",   "type": "uint256" }
    ],
    "name": "ExpenseLogged",
    "type": "event"
  },
  {
    "inputs": [
      { "internalType": "string",  "name": "_ngoId",       "type": "string"  },
      { "internalType": "uint256", "name": "_amountInINR", "type": "uint256" },
      { "internalType": "string",  "name": "_category",    "type": "string"  },
      { "internalType": "string",  "name": "_receiptUrl",  "type": "string"  }
    ],
    "name": "logExpense",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getAllExpenses",
    "outputs": [
      {
        "components": [
          { "internalType": "uint256", "name": "id",          "type": "uint256" },
          { "internalType": "string",  "name": "ngoId",       "type": "string"  },
          { "internalType": "uint256", "name": "amountInINR", "type": "uint256" },
          { "internalType": "string",  "name": "category",    "type": "string"  },
          { "internalType": "string",  "name": "receiptUrl",  "type": "string"  },
          { "internalType": "uint256", "name": "timestamp",   "type": "uint256" }
        ],
        "internalType": "struct NGOTracker.Expense[]",
        "name": "",
        "type": "tuple[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getExpenseCount",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "owner",
    "outputs": [{ "internalType": "address", "name": "", "type": "address" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "name": "expenses",
    "outputs": [
      { "internalType": "uint256", "name": "id",          "type": "uint256" },
      { "internalType": "string",  "name": "ngoId",       "type": "string"  },
      { "internalType": "uint256", "name": "amountInINR", "type": "uint256" },
      { "internalType": "string",  "name": "category",    "type": "string"  },
      { "internalType": "string",  "name": "receiptUrl",  "type": "string"  },
      { "internalType": "uint256", "name": "timestamp",   "type": "uint256" }
    ],
    "stateMutability": "view",
    "type": "function"
  }
];

const SEPOLIA_RPC = 'https://ethereum-sepolia-rpc.publicnode.com';
const SEPOLIA_CHAIN_ID = '0xaa36a7'; // 11155111 in decimal
const ETHERSCAN_BASE = 'https://sepolia.etherscan.io';

// ── NGO List ───────────────────────────────────────────────
const NGO_LIST = [
  { id: 'aahwahan',            name: 'Aahwahan Foundation',               category: 'Flood Relief' },
  { id: 'seeds-india',         name: 'SEEDS India',                       category: 'Flood Relief' },
  { id: 'reliance-foundation', name: 'Reliance Foundation',               category: 'Flood Relief' },
  { id: 'bal-raksha-bharat',   name: 'Bal Raksha Bharat',                 category: 'Flood Relief' },
  { id: 'helpage-india',       name: 'HelpAge India',                     category: 'Healthcare' },
  { id: 'people-to-people',    name: 'People to People Health Foundation',category: 'Healthcare' },
  { id: 'actionaid-india',     name: 'ActionAid Association India',       category: 'Healthcare' },
  { id: 'sewa',                name: 'SEWA',                              category: 'Women Empowerment' },
  { id: 'breakthrough-india',  name: 'Breakthrough India',                category: 'Women Empowerment' },
  { id: 'azad-foundation',     name: 'Azad Foundation',                   category: 'Women Empowerment' },
  { id: 'snehalaya',           name: 'Snehalaya',                         category: 'Women Empowerment' },
  { id: 'akshaya-patra',       name: 'The Akshaya Patra Foundation',      category: 'Hunger Elimination' },
  { id: 'mukul-madhav',        name: 'Mukul Madhav Foundation',           category: 'Hunger Elimination' },
  { id: 'annapoorna-trust',    name: 'Annapoorna Trust',                  category: 'Hunger Elimination' },
  { id: 'givedo',              name: 'Give.do (GiveIndia)',               category: 'Hunger Elimination' }
];

const EXPENSE_CATEGORIES = [
  'Medical Supplies',
  'Food & Rations',
  'Shelter & Housing',
  'Education & Training',
  'Operational Costs',
  'Transport & Logistics',
  'Emergency Relief',
  'Water & Sanitation'
];

// ── State ──────────────────────────────────────────────────
let sessionDonationsTotal = 0;
let sessionDonationsCount = 0;
let onChainLoggedTotal = 0;
let onChainLoggedCount = 0;

let totalINRRaised = 0;
let donationCount = 0;

let connectedAddress = null;
let signer = null;

// ── Utility ────────────────────────────────────────────────
function formatINR(amount) {
  return Number(amount).toLocaleString('en-IN');
}

/**
 * Live Stats Sync — Updates the Fund Raised block and Donors count in the Donate section
 * whenever a payment is made or scanned from Etherscan / Sepolia RPC.
 */
function updateDonateSectionStats() {
  totalINRRaised = sessionDonationsTotal + onChainLoggedTotal;
  donationCount = sessionDonationsCount + onChainLoggedCount;

  const raisedEl = document.getElementById('stat-total-raised');
  const countEl = document.getElementById('stat-donations');

  if (raisedEl) {
    raisedEl.innerHTML = `<span class="currency">₹</span>${formatINR(totalINRRaised)}`;
  }
  if (countEl) {
    countEl.textContent = donationCount;
  }
}

/**
 * Load persisted donation & expense stats from local storage & Firebase cache
 */
function loadStatsFromDatabase() {
  try {
    const historyStr = localStorage.getItem('paardarsh_transactions');
    if (historyStr) {
      const records = JSON.parse(historyStr);
      let localSum = 0;
      let localCount = 0;
      records.forEach(r => {
        if (r.type === 'donation' && r.amount) {
          localSum += Number(r.amount);
          localCount++;
        }
      });
      sessionDonationsTotal = Math.max(sessionDonationsTotal, localSum);
      sessionDonationsCount = Math.max(sessionDonationsCount, localCount);
      updateDonateSectionStats();
    }
  } catch (err) {
    console.warn('[Stats] Cache load notice:', err);
  }
}

function generateTxId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let id = 'PD-';
  for (let i = 0; i < 12; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return id;
}

function truncateAddr(addr) {
  if (!addr) return '';
  return addr.slice(0, 6) + '...' + addr.slice(-4);
}

function formatTimestamp(unixTs) {
  const d = new Date(Number(unixTs) * 1000);
  return d.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true
  });
}

// ══════════════════════════════════════════════════════════
//  TAB NAVIGATION
// ══════════════════════════════════════════════════════════
function initTabs() {
  const tabs = document.querySelectorAll('.tp-tab');
  const panels = document.querySelectorAll('.tp-panel');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-tab');
      tabs.forEach(t => t.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(target).classList.add('active');

      // Auto-load audit feed when switching to tab
      if (target === 'panel-audit') {
        loadAuditFeed();
      }
    });
  });
}

/**
 * Active Name Helper — Auto-fetches the user's Full Name from current session or localStorage
 */
function getActiveName() {
  if (window.currentUser && window.currentUser.displayName) {
    return window.currentUser.displayName.trim();
  }
  const savedName = localStorage.getItem('paardarsh_user_fullname');
  if (savedName && savedName.trim()) {
    return savedName.trim();
  }
  if (window.currentUser && window.currentUser.email) {
    return window.currentUser.email.split('@')[0];
  }
  const savedEmail = localStorage.getItem('paardarsh_user_email');
  if (savedEmail && savedEmail.trim()) {
    return savedEmail.split('@')[0];
  }
  return '';
}

/**
 * Sync & Lock Donor Profile — Auto-fetches full name and email from login session
 * and locks the name field so it cannot be edited by the user.
 */
function syncDonorProfile() {
  const nameInput = document.getElementById('donor-name');
  const emailInput = document.getElementById('donor-email');

  const activeName = getActiveName();
  const activeEmail = (window.currentUser && window.currentUser.email)
    ? window.currentUser.email
    : (localStorage.getItem('paardarsh_user_email') || '');

  if (nameInput && activeName) {
    nameInput.value = activeName;
    nameInput.readOnly = true;
    nameInput.style.background = 'rgba(232, 145, 60, 0.08)';
    nameInput.style.borderColor = 'rgba(232, 145, 60, 0.35)';
    nameInput.style.cursor = 'not-allowed';
    nameInput.title = 'Full Name auto-fetched from login session (locked)';
  }

  if (emailInput && activeEmail) {
    emailInput.value = activeEmail;
    emailInput.readOnly = true;
    emailInput.style.background = 'rgba(232, 145, 60, 0.08)';
    emailInput.style.borderColor = 'rgba(232, 145, 60, 0.35)';
    emailInput.style.cursor = 'not-allowed';
    emailInput.title = 'Email auto-fetched from login session (locked)';
  }
}

function findNgoMatch(query) {
  if (!query) return null;
  const q = query.toLowerCase().trim();
  return NGO_LIST.find(n =>
    n.id.toLowerCase() === q ||
    n.name.toLowerCase().includes(q) ||
    q.includes(n.name.toLowerCase()) ||
    q.includes(n.id.toLowerCase())
  );
}

// ══════════════════════════════════════════════════════════
//  DONOR PORTAL — Dummy INR Payment
// ══════════════════════════════════════════════════════════
function initDonorPortal() {
  const form = document.getElementById('donor-form');
  const modal = document.getElementById('payment-modal');
  const closeBtn = document.getElementById('modal-close');
  const processing = document.getElementById('payment-processing');
  const receipt = document.getElementById('payment-receipt');

  // Auto-fetch & lock donor name from login
  syncDonorProfile();

  // Populate NGO select & pre-select if clicked from an NGO card
  const ngoSelect = document.getElementById('donor-ngo');
  if (ngoSelect) {
    ngoSelect.innerHTML = '<option value="">Choose an organization...</option>';
    NGO_LIST.forEach(ngo => {
      const opt = document.createElement('option');
      opt.value = ngo.id;
      opt.textContent = `${ngo.name} — ${ngo.category}`;
      ngoSelect.appendChild(opt);
    });

    const cardNgoQuery = sessionStorage.getItem('paardarsh_card_ngo');
    sessionStorage.removeItem('paardarsh_card_ngo');

    if (cardNgoQuery) {
      const matched = findNgoMatch(cardNgoQuery);
      if (matched) {
        ngoSelect.value = matched.id;
      }
    } else {
      ngoSelect.value = '';
    }
  }

  // Form submit → open payment modal
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('donor-name').value.trim();
    const email = document.getElementById('donor-email').value.trim();
    const ngoId = ngoSelect.value;
    const amount = parseInt(document.getElementById('donor-amount').value, 10);

    if (!name || !email || !ngoId || !amount || amount < 1) {
      alert('Please fill all fields with valid values.');
      return;
    }

    const ngo = NGO_LIST.find(n => n.id === ngoId);
    openPaymentModal(name, email, ngo, amount);
  });

  // Close modal
  closeBtn.addEventListener('click', () => {
    modal.classList.remove('active');
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('active');
  });

  // Payment method tabs inside modal
  document.querySelectorAll('.tp-modal-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tp-modal-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tp-modal-pay-section').forEach(s => s.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(tab.getAttribute('data-pay')).classList.add('active');
    });
  });

  // Pay button
  document.getElementById('modal-pay-btn').addEventListener('click', () => {
    processPayment();
  });

  // Receipt close
  document.getElementById('receipt-close-btn').addEventListener('click', () => {
    receipt.classList.remove('active');
  });
}

let currentPayment = {};

function openPaymentModal(name, email, ngo, amount) {
  currentPayment = { name, email, ngo, amount };

  document.getElementById('modal-amount-value').textContent = `₹${formatINR(amount)}`;
  document.getElementById('modal-ngo-name').textContent = `Donating to ${ngo.name}`;
  document.getElementById('modal-pay-btn').textContent = `Pay ₹${formatINR(amount)}`;

  document.getElementById('payment-modal').classList.add('active');
}

function processPayment() {
  const modal = document.getElementById('payment-modal');
  const processing = document.getElementById('payment-processing');
  const receipt = document.getElementById('payment-receipt');
  const processingText = document.getElementById('processing-text');

  modal.classList.remove('active');
  processing.classList.add('active');
  processingText.textContent = 'Verifying payment details...';

  setTimeout(() => {
    processingText.textContent = 'Processing payment via Razorpay...';
  }, 800);

  setTimeout(() => {
    processingText.textContent = 'Confirming transaction...';
  }, 1600);

  setTimeout(() => {
    processing.classList.remove('active');

    // Update counters & Donate section stats
    sessionDonationsTotal += currentPayment.amount;
    sessionDonationsCount++;
    updateDonateSectionStats();

    // Generate receipt
    const txId = generateTxId();
    const now = new Date();
    document.getElementById('receipt-txid').textContent = txId;
    document.getElementById('receipt-ngo').textContent = currentPayment.ngo.name;
    document.getElementById('receipt-donor').textContent = currentPayment.name;
    document.getElementById('receipt-amount').textContent = `₹${formatINR(currentPayment.amount)}`;
    document.getElementById('receipt-date').textContent = now.toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit', hour12: true
    });
    document.getElementById('receipt-method').textContent = 'Razorpay (Dummy)';

    receipt.classList.add('active');

    // Save transaction to Firebase Database
    if (typeof window.saveTransactionToFirebase === 'function') {
      window.saveTransactionToFirebase({
        type: 'donation',
        txId: txId,
        donorName: currentPayment.name,
        donorEmail: currentPayment.email,
        ngoId: currentPayment.ngo.id,
        ngoName: currentPayment.ngo.name,
        ngoCategory: currentPayment.ngo.category,
        amount: currentPayment.amount,
        currency: 'INR',
        paymentMethod: 'Razorpay (Dummy)',
        status: 'SUCCESS'
      });
    }

    // Reset form
    document.getElementById('donor-form').reset();
  }, 2400);
}

// ══════════════════════════════════════════════════════════
//  NGO ADMIN PORTAL — Web3 / MetaMask
// ══════════════════════════════════════════════════════════
function initAdminPortal() {
  const connectBtn = document.getElementById('btn-connect-wallet');
  const expenseForm = document.getElementById('expense-form');

  // Populate NGO select for admin
  const adminNgoSelect = document.getElementById('admin-ngo');
  NGO_LIST.forEach(ngo => {
    const opt = document.createElement('option');
    opt.value = ngo.id;
    opt.textContent = ngo.name;
    adminNgoSelect.appendChild(opt);
  });

  // Populate category select
  const catSelect = document.getElementById('admin-category');
  EXPENSE_CATEGORIES.forEach(cat => {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = cat;
    catSelect.appendChild(opt);
  });

  // Connect wallet
  connectBtn.addEventListener('click', connectWallet);

  // Submit expense
  expenseForm.addEventListener('submit', (e) => {
    e.preventDefault();
    logExpenseOnChain();
  });
}

async function connectWallet() {
  if (typeof window.ethereum === 'undefined') {
    alert('MetaMask is not installed. Please install MetaMask to use the admin portal.');
    return;
  }

  try {
    // Request accounts
    const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
    connectedAddress = accounts[0];

    // Switch to Ethereum Sepolia
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: SEPOLIA_CHAIN_ID }]
      });
    } catch (switchErr) {
      // Chain not added — add it
      if (switchErr.code === 4902) {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: SEPOLIA_CHAIN_ID,
            chainName: 'Ethereum Sepolia Testnet',
            nativeCurrency: { name: 'Sepolia Ether', symbol: 'ETH', decimals: 18 },
            rpcUrls: [SEPOLIA_RPC],
            blockExplorerUrls: [ETHERSCAN_BASE]
          }]
        });
      } else {
        throw switchErr;
      }
    }

    // Create signer
    const provider = new ethers.BrowserProvider(window.ethereum);
    signer = await provider.getSigner();

    // Update UI
    document.getElementById('wallet-dot').classList.add('connected');
    document.getElementById('wallet-text').textContent = 'Connected';
    document.getElementById('wallet-address').textContent = truncateAddr(connectedAddress);
    document.getElementById('wallet-address').style.display = 'inline-block';
    document.getElementById('wallet-network').style.display = 'inline-block';
    document.getElementById('btn-connect-wallet').textContent = 'Wallet Connected';
    document.getElementById('btn-connect-wallet').disabled = true;
    document.getElementById('btn-log-expense').disabled = false;

    // Listen for account/chain changes
    window.ethereum.on('accountsChanged', (accs) => {
      if (accs.length === 0) {
        disconnectWalletUI();
      } else {
        connectedAddress = accs[0];
        document.getElementById('wallet-address').textContent = truncateAddr(connectedAddress);
      }
    });

    window.ethereum.on('chainChanged', () => {
      window.location.reload();
    });

  } catch (err) {
    console.error('Wallet connection error:', err);
    alert('Failed to connect wallet: ' + (err.message || err));
  }
}

function disconnectWalletUI() {
  connectedAddress = null;
  signer = null;
  document.getElementById('wallet-dot').classList.remove('connected');
  document.getElementById('wallet-text').textContent = 'Not Connected';
  document.getElementById('wallet-address').style.display = 'none';
  document.getElementById('wallet-network').style.display = 'none';
  document.getElementById('btn-connect-wallet').textContent = 'Connect Admin Wallet';
  document.getElementById('btn-connect-wallet').disabled = false;
  document.getElementById('btn-log-expense').disabled = true;
}

async function logExpenseOnChain() {
  if (!signer) {
    alert('Please connect your wallet first.');
    return;
  }

  if (CONTRACT_ADDRESS === '0x0000000000000000000000000000000000000000') {
    alert('Contract not deployed yet. Please deploy NGOTracker.sol on Ethereum Sepolia and update CONTRACT_ADDRESS in app.js.');
    return;
  }

  const ngoId = document.getElementById('admin-ngo').value;
  const amount = parseInt(document.getElementById('admin-amount').value, 10);
  const category = document.getElementById('admin-category').value;
  const receiptUrl = document.getElementById('admin-receipt-url').value.trim() || 'N/A';

  if (!ngoId || !amount || !category) {
    alert('Please fill all required fields.');
    return;
  }

  const ngo = NGO_LIST.find(n => n.id === ngoId);
  const txStatus = document.getElementById('tx-status');
  const txIcon = document.getElementById('tx-status-icon');
  const txText = document.getElementById('tx-status-text');
  const txSub = document.getElementById('tx-status-sub');
  const txLink = document.getElementById('tx-status-link');
  const txCloseBtn = document.getElementById('tx-close-btn');

  txCloseBtn.style.display = 'none';
  txLink.style.display = 'none';
  txIcon.innerHTML = '<div class="tp-spinner"></div>';
  txText.textContent = 'Awaiting MetaMask Signature...';
  txSub.textContent = `Logging ₹${formatINR(amount)} expense for ${ngo ? ngo.name : ngoId}`;
  txStatus.classList.add('active');

  try {
    const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
    const tx = await contract.logExpense(ngoId, amount, category, receiptUrl);

    txText.textContent = 'Mining Block on Ethereum Sepolia...';
    txSub.textContent = `Transaction hash: ${truncateAddr(tx.hash)}`;

    const receipt = await tx.wait();

    // Success
    txIcon.innerHTML = `
      <div style="width: 56px; height: 56px; background: rgba(61,163,135,0.15); border: 2px solid var(--teal); border-radius: 50%; display: flex; align-items: center; justify-content: center;">
        <svg viewBox="0 0 24 24" fill="none" stroke="var(--teal)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="width: 28px; height: 28px;">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      </div>`;
    txText.textContent = `✓ Expense Logged on Block #${receipt.blockNumber}`;
    txSub.textContent = `₹${formatINR(amount)} — ${category} — ${ngo ? ngo.name : ngoId}`;
    txLink.href = `${ETHERSCAN_BASE}/tx/${tx.hash}`;
    txLink.textContent = 'View on Etherscan →';
    txLink.style.display = 'inline-block';
    txCloseBtn.style.display = 'inline-flex';

    // Save transaction to Firebase Database (non-blocking)
    if (typeof window.saveTransactionToFirebase === 'function') {
      window.saveTransactionToFirebase({
        type: 'expense',
        txHash: tx.hash,
        blockNumber: receipt.blockNumber ? receipt.blockNumber.toString() : 'N/A',
        ngoId: ngoId,
        ngoName: ngo ? ngo.name : ngoId,
        amountInINR: amount,
        currency: 'INR',
        category: category,
        receiptUrl: receiptUrl,
        contractAddress: CONTRACT_ADDRESS,
        chain: 'Ethereum Sepolia',
        chainId: SEPOLIA_CHAIN_ID,
        etherscanUrl: `${ETHERSCAN_BASE}/tx/${tx.hash}`,
        adminAddress: connectedAddress,
        status: 'MINED'
      });
    }

    // Reset form
    document.getElementById('expense-form').reset();

  } catch (err) {
    console.error('Transaction error:', err);
    txIcon.innerHTML = `
      <div style="width: 56px; height: 56px; background: rgba(239,68,68,0.15); border: 2px solid #ef4444; border-radius: 50%; display: flex; align-items: center; justify-content: center;">
        <svg viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="width: 28px; height: 28px;">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </div>`;

    let errorMsg = 'Transaction failed.';
    if (err.code === 'ACTION_REJECTED' || err.code === 4001) {
      errorMsg = 'Transaction rejected by user.';
    } else if (err.reason) {
      errorMsg = err.reason;
    } else if (err.message) {
      errorMsg = err.message.substring(0, 120);
    }

    txText.textContent = 'Transaction Failed';
    txSub.textContent = errorMsg;
    txCloseBtn.style.display = 'inline-flex';
  }

  txCloseBtn.addEventListener('click', () => {
    txStatus.classList.remove('active');
  }, { once: true });
}

// ══════════════════════════════════════════════════════════
//  PUBLIC AUDIT FEED — Only Scans & Displays Verified NGO Expenditures from Sepolia (Etherscan)
// ══════════════════════════════════════════════════════════
async function loadAuditFeed() {
  const grid = document.getElementById('audit-grid');
  const emptyState = document.getElementById('audit-empty');
  const countEl = document.getElementById('audit-count');
  const loadBtn = document.getElementById('btn-load-audit');

  grid.innerHTML = '';
  emptyState.style.display = 'none';
  loadBtn.disabled = true;
  loadBtn.textContent = 'Scanning Etherscan...';

  const activeName = getActiveName();

  if (CONTRACT_ADDRESS === '0x0000000000000000000000000000000000000000') {
    grid.innerHTML = '';
    emptyState.style.display = 'block';
    document.querySelector('.tp-empty-title').textContent = 'Contract Not Deployed';
    document.querySelector('.tp-empty-text').textContent =
      'The NGOTracker smart contract has not been deployed yet. Deploy it on Ethereum Sepolia Testnet and update CONTRACT_ADDRESS in app.js.';
    loadBtn.disabled = false;
    loadBtn.textContent = 'Refresh Feed';
    return;
  }

  try {
    const provider = new ethers.JsonRpcProvider(SEPOLIA_RPC);
    const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
    const expenses = await contract.getAllExpenses();

    // Calculate total on-chain expenses scanned from Etherscan / Sepolia RPC
    let scannedSum = 0;
    expenses.forEach(exp => {
      scannedSum += Number(exp.amountInINR || 0);
    });

    onChainLoggedTotal = scannedSum;
    onChainLoggedCount = expenses.length;
    updateDonateSectionStats();

    countEl.textContent = expenses.length;

    if (expenses.length === 0) {
      emptyState.style.display = 'block';
      document.querySelector('.tp-empty-title').textContent = 'No On-Chain Expenditures Logged Yet';
      document.querySelector('.tp-empty-text').textContent =
        'Once NGO administrators log expenditures on the Ethereum Sepolia blockchain, they will be scanned via public RPC and displayed here as verified Etherscan audit records.';
    } else {
      // Render newest first — ONLY scanned on-chain NGO expenditures from Sepolia
      const sorted = [...expenses].reverse();
      sorted.forEach(exp => {
        const ngo = NGO_LIST.find(n => n.id === exp.ngoId) || { name: exp.ngoId, category: 'General' };
        const card = document.createElement('div');
        card.className = 'tp-expense-card';
        card.innerHTML = `
          <div class="tp-expense-header">
            <div>
              <div class="tp-expense-ngo">${escapeHtml(ngo.name)}</div>
              <span class="tp-expense-category">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:10px;height:10px"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                ${escapeHtml(exp.category)}
              </span>
            </div>
            <div class="tp-expense-amount"><span class="currency">₹</span>${formatINR(exp.amountInINR.toString())}</div>
          </div>
          <div class="tp-expense-meta">
            <div class="tp-expense-meta-row">
              <span class="tp-expense-meta-label">Logged By</span>
              <span class="tp-expense-meta-value" style="color: var(--amber); font-weight:600;">NGO Admin (${escapeHtml(activeName || 'Verified NGO')})</span>
            </div>
            <div class="tp-expense-meta-row">
              <span class="tp-expense-meta-label">Timestamp</span>
              <span class="tp-expense-meta-value">${formatTimestamp(exp.timestamp)}</span>
            </div>
            <div class="tp-expense-meta-row">
              <span class="tp-expense-meta-label">Receipt</span>
              <span class="tp-expense-meta-value">
                ${exp.receiptUrl && exp.receiptUrl !== 'N/A'
                  ? `<a href="${escapeHtml(exp.receiptUrl)}" target="_blank" rel="noopener">View Receipt →</a>`
                  : 'Not provided'}
              </span>
            </div>
            <div class="tp-expense-meta-row">
              <span class="tp-expense-meta-label">Expense ID</span>
              <span class="tp-expense-meta-value">#${exp.id.toString()}</span>
            </div>
            <div class="tp-expense-meta-row">
              <span class="tp-expense-meta-label">Verification</span>
              <span class="tp-expense-meta-value">
                <a href="${ETHERSCAN_BASE}/address/${CONTRACT_ADDRESS}" target="_blank" rel="noopener" class="tp-verified-badge">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                  Verified on Etherscan
                </a>
              </span>
            </div>
          </div>
        `;
        grid.appendChild(card);
      });
    }
  } catch (err) {
    console.error('Audit feed error:', err);
    emptyState.style.display = 'block';
    document.querySelector('.tp-empty-title').textContent = 'Connection Error';
    document.querySelector('.tp-empty-text').textContent =
      `Could not connect to Ethereum Sepolia RPC. Error: ${err.message || err}`;
  }

  loadBtn.disabled = false;
  loadBtn.textContent = 'Refresh Feed';
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ══════════════════════════════════════════════════════════
//  INITIALIZATION
// ══════════════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  initDonorPortal();
  initAdminPortal();
  syncDonorProfile();
  loadStatsFromDatabase();

  if (typeof window.updateDonateButtonRouteVisibility === 'function') {
    window.updateDonateButtonRouteVisibility();
  }

  // Auto-scan Etherscan / Sepolia RPC on page load to update Fund Raised & Donors block
  loadAuditFeed();

  // Refresh audit feed button
  document.getElementById('btn-load-audit').addEventListener('click', loadAuditFeed);
});
