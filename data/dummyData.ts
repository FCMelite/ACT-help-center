import { HelpCenterData } from '../types';

export const dummyData: HelpCenterData = {
  categories: [
    {
      id: 'cat-1',
      name: 'Getting Started',
      description: 'Learn the basics of setting up and using your account.',
      articles: [
        {
          id: 'art-1',
          title: 'Welcome to Altcoin Trader',
          content: '<p>This is your new, locally-managed help center!</p><p>You can <strong>add</strong>, <strong>edit</strong>, and <strong>delete</strong> categories and articles using the Admin Panel.</p><ul><li>Click the "Admin" button in the header to get started.</li><li>All your changes will be saved in your browser\'s local storage.</li></ul>',
          status: 'published',
          linkedArticles: ['art-101', 'art-2'],
          isTopArticle: true,
          visitCount: 152,
        },
        {
          id: 'art-101',
          title: 'How to Create an Account',
          content: '<p>Creating an account with Altcoin Trader is simple and fast. Follow these steps to get started:</p><ol><li>Navigate to our homepage and click the "Sign Up" button.</li><li>Enter your email address and create a strong password.</li><li>Agree to the terms of service and click "Create Account".</li><li>You will receive a verification email. Click the link inside to confirm your email address.</li></ol><p>Once your email is verified, you can log in to your new account!</p>',
          status: 'published',
          tags: ['account', 'signup', 'kyc'],
          linkedArticles: ['art-102', 'art-203'],
          isTopArticle: true,
          visitCount: 289,
        },
        {
          id: 'art-102',
          title: 'Verifying Your Identity (KYC)',
          content: '<p>To comply with regulations and ensure the security of our platform, all users must complete a Know Your Customer (KYC) verification process.</p><p>You will need to provide:</p><ul><li>A valid government-issued ID (Passport, Driver\'s License, or National ID card).</li><li>A proof of address document (like a utility bill or bank statement) dated within the last 3 months.</li><li>A selfie holding your ID.</li></ul><p>The verification process is usually completed within a few hours.</p>',
          status: 'published',
          tags: ['account', 'kyc', 'verification'],
          imageUrl: 'https://placehold.co/600x300/1e293b/94a3b8?text=KYC+Process',
          visitCount: 173,
        },
      ],
    },
    {
        id: 'cat-2',
        name: 'Security',
        description: 'Best practices for keeping your account and funds secure.',
        articles: [
            {
                id: 'art-2',
                title: 'Enable Two-Factor Authentication (2FA)',
                content: '<p>Two-Factor Authentication (2FA) is a crucial security layer that helps protect your account from unauthorized access.</p><p>To enable it:</p><ol><li>Go to your <strong>Security Settings</strong>.</li><li>Find the 2FA section.</li><li>Follow the on-screen instructions using an authenticator app like Google Authenticator or Authy.</li></ol><p>Make sure to save your backup codes in a safe place!</p>',
                status: 'published',
                tags: ['security', '2fa', 'authentication'],
                isTopArticle: true,
                visitCount: 345,
            },
            {
                id: 'art-201',
                title: 'What is an Anti-Phishing Code?',
                content: '<p>An Anti-Phishing Code is a unique code that you set in your security settings. Once set, this code will be included in all official emails you receive from Altcoin Trader.</p><p>This helps you verify that an email is legitimate and not a phishing attempt. If an email claiming to be from us does not include your unique code, do not click any links or download any attachments.</p>',
                status: 'published',
                tags: ['security', 'phishing', 'email'],
                linkedArticles: ['art-202'],
                visitCount: 98,
            },
            {
                id: 'art-202',
                title: 'Recognizing Phishing Attempts',
                content: '<p>Phishing is a common tactic used by scammers to steal your personal information and funds. Be on the lookout for:</p><ul><li>Emails with a sense of urgency, threatening to close your account.</li><li>Poor grammar and spelling mistakes.</li><li>Links that lead to websites with slightly different URLs than the official Altcoin Trader site.</li><li>Requests for your password or 2FA codes. <strong>We will never ask for this information.</strong></li></ul>',
                status: 'draft',
                tags: ['security', 'phishing', 'scams'],
                visitCount: 0,
            },
            {
                id: 'art-203',
                title: 'Choosing a Strong Password',
                content: '<p>A strong password is your first line of defense. A strong password should be:</p><ul><li>At least 12 characters long.</li><li>A mix of uppercase letters, lowercase letters, numbers, and symbols.</li><li>Unique to this website and not used anywhere else.</li></ul><p>Consider using a password manager to generate and store strong, unique passwords for all your accounts.</p>',
                status: 'published',
                tags: ['security', 'password', 'account'],
                linkedArticles: ['art-501'],
                visitCount: 184,
            }
        ]
    },
    {
        id: 'cat-3',
        name: 'Deposits & Withdrawals',
        description: 'Everything you need to know about moving funds.',
        articles: [
            {
                id: 'art-301',
                title: 'How to Deposit Cryptocurrency',
                content: '<p>To deposit crypto, navigate to the "Wallets" section and find the cryptocurrency you wish to deposit. Click "Deposit" to see your unique wallet address and QR code.</p><p><strong>Important:</strong> Only send the correct cryptocurrency to its corresponding address. Sending a different coin to an address may result in the permanent loss of your funds.</p>',
                status: 'published',
                tags: ['crypto', 'deposit', 'wallet'],
                isTopArticle: true,
                visitCount: 215,
            },
            {
                id: 'art-302',
                title: 'How to Deposit Fiat (ZAR)',
                content: '<p>We support deposits in South African Rand (ZAR) via EFT. In the "Wallets" section, select ZAR and click "Deposit". You will be provided with our banking details and a unique reference number.</p><p>Please use your unique reference number for all deposits to ensure the funds are allocated to your account without delay.</p>',
                status: 'published',
                tags: ['fiat', 'deposit', 'zar', 'banking'],
                imageUrl: 'https://placehold.co/600x300/1e293b/94a3b8?text=ZAR+Deposit',
                isTopArticle: true,
                visitCount: 250,
            },
            {
                id: 'art-303',
                title: 'Withdrawal Processing Times',
                content: '<p>Crypto withdrawals are processed automatically and are usually broadcast to the network within a few minutes. Fiat (ZAR) withdrawals are processed multiple times daily during business hours. Withdrawals requested after hours or on weekends will be processed the next business day.</p>',
                status: 'published',
                tags: ['withdrawal', 'processing time', 'crypto', 'fiat'],
                visitCount: 112,
            },
            {
                id: 'art-305',
                title: 'Common Withdrawal Issues',
                content: '<p>If you\'re having trouble with a withdrawal, check these common issues:</p><ul><li><strong>Incorrect Address:</strong> Double-check that the destination crypto address is correct. Withdrawals to incorrect addresses are irreversible.</li><li><strong>Network Congestion:</strong> High traffic on a cryptocurrency network can delay confirmation times.</li><li><strong>Withdrawal Holds:</strong> For security, we may place a temporary hold on withdrawals after a password change or 2FA reset.</li></ul>',
                status: 'published',
                tags: ['withdrawal', 'troubleshooting', 'funds', 'crypto'],
                linkedArticles: ['art-602'],
                visitCount: 95,
            },
            {
                id: 'art-304',
                title: 'Supported Cryptocurrencies (Legacy)',
                content: '<p>This article listed our old set of supported cryptocurrencies. It has been replaced by the dynamic list on our Markets page.</p>',
                status: 'archived',
                visitCount: 5,
            }
        ]
    },
    {
      id: 'cat-4',
      name: 'Trading & Features',
      description: 'Guides on how to use our trading platform and features.',
      articles: [
        {
          id: 'art-401',
          title: 'Placing a Market Order',
          content: '<h3>What is a Market Order?</h3><p>A market order is the simplest type of trade. It allows you to buy or sell a cryptocurrency immediately at the best available current price.</p><h3>How to Place One:</h3><ol><li>Select your desired market (e.g., BTC/ZAR).</li><li>Find the "Market" order tab.</li><li>Enter the amount you wish to buy or sell.</li><li>Click the "Buy" or "Sell" button to execute the trade instantly.</li></ol>',
          status: 'published',
          tags: ['trading', 'market order', 'buy', 'sell'],
          linkedArticles: ['art-402', 'art-405'],
          isTopArticle: true,
          visitCount: 198,
        },
        {
          id: 'art-402',
          title: 'Understanding Limit Orders',
          content: '<p>A limit order allows you to set a specific price at which you want to buy or sell a cryptocurrency. Your order will only be filled if the market reaches your limit price.</p><p>This gives you more control over the execution price but does not guarantee that your order will be filled.</p>',
          status: 'published',
          tags: ['trading', 'limit order', 'buy', 'sell', 'orders'],
          visitCount: 88,
        },
        {
          id: 'art-403',
          title: 'What are Trading Fees?',
          content: '<p>We charge a small fee for executing trades on our platform. Our fee structure is based on a maker-taker model. You can view the full fee schedule on our "Fees" page. The fee is automatically deducted from your balance when your order is filled.</p>',
          status: 'published',
          tags: ['trading', 'fees'],
          visitCount: 130,
        },
        {
          id: 'art-404',
          title: 'Using the Auto-Buy Feature',
          content: '<p>The auto-buy feature allows you to set up recurring purchases of your favorite cryptocurrencies. You can set it to buy daily, weekly, or monthly.</p><p>This is a great way to dollar-cost average (DCA) into the market. This feature is currently in beta and will be released to all users soon.</p>',
          status: 'draft',
          tags: ['trading', 'dca', 'auto-buy'],
          visitCount: 0,
        },
        {
          id: 'art-405',
          title: 'Using Stop-Loss Orders',
          content: '<p>A stop-loss order is a risk management tool. It\'s an order placed to sell a cryptocurrency when it reaches a certain price, known as the stop price. This is designed to limit an investor\'s loss on a position.</p><p>For example, if you buy Bitcoin at 1,000,000 ZAR, you might place a stop-loss order at 950,000 ZAR to limit your potential loss to 5%.</p>',
          status: 'published',
          tags: ['trading', 'risk management', 'orders', 'stop-loss'],
          visitCount: 115,
        }
      ],
    },
    {
      id: 'cat-5',
      name: 'Account Management',
      description: 'Manage your account settings and personal information.',
      articles: [
        {
          id: 'art-501',
          title: 'How to Change Your Password',
          content: '<p>For security reasons, we recommend changing your password periodically. You can do this from the "Security" section of your account settings. You will be asked to enter your old password and then your new password twice.</p>',
          status: 'published',
          tags: ['account', 'password', 'security'],
          linkedArticles: ['art-2', 'art-203'],
          visitCount: 75,
        },
        {
          id: 'art-502',
          title: 'How to Close Your Account',
          content: '<p>If you wish to close your Altcoin Trader account, please contact our support team. They will guide you through the process. Please ensure you have withdrawn all your funds before requesting account closure.</p>',
          status: 'published',
          tags: ['account', 'closure'],
          visitCount: 41,
        },
      ]
    },
    {
      id: 'cat-6',
      name: 'Troubleshooting',
      description: 'Find solutions to common problems and issues.',
      articles: [
        {
          id: 'art-601',
          title: 'Login Issues and How to Solve Them',
          content: '<p>If you are having trouble logging in, please try the following:</p><ul><li>Double-check your email and password.</li><li>Clear your browser cache and cookies.</li><li>Use the "Forgot Password" link if you cannot remember your password.</li><li>Ensure your 2FA code is correct and your device\'s time is synced.</li></ul>',
          status: 'published',
          tags: ['login', 'troubleshooting', 'account', 'password', '2fa'],
          isTopArticle: true,
          visitCount: 301,
        },
        {
          id: 'art-602',
          title: 'My Deposit is Not Reflecting',
          content: '<p>Fiat (ZAR) deposits can take some time to reflect depending on the banks. If you did not use the correct reference number, this can cause delays. Crypto deposits require a certain number of network confirmations before they are credited to your account. You can check the status on a block explorer.</p>',
          status: 'published',
          tags: ['deposit', 'troubleshooting', 'funds', 'crypto', 'fiat'],
          visitCount: 190,
        },
        {
          id: 'art-604',
          title: 'Why is My Trade Not Executing?',
          content: '<p>If your trade order is not executing, it could be for a few reasons:</p><ul><li><strong>Market Orders:</strong> These should execute immediately. If not, it could be a rare system issue. Please contact support.</li><li><strong>Limit Orders:</strong> Your order will only fill if the market price reaches your specified limit price. If the market moves away from your price, the order will remain open but unfilled.</li><li><strong>Insufficient Funds:</strong> Ensure you have enough funds in your wallet to cover the total cost of the trade, including fees.</li></ul>',
          status: 'published',
          tags: ['trading', 'troubleshooting', 'orders', 'market order', 'limit order'],
          linkedArticles: ['art-401', 'art-402'],
          visitCount: 65,
        },
        {
          id: 'art-603',
          title: 'Why is my BTC Withdrawal Delayed?',
          content: '<p>Sometimes the Bitcoin network can be very congested, leading to longer confirmation times and higher fees. This article is outdated as we have implemented dynamic fee adjustments.</p>',
          status: 'archived',
          visitCount: 12,
        }
      ]
    }
  ],
};
