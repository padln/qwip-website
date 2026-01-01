// Vercel Edge Function for email subscription via Brevo (SendInBlue)
export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // CORS headers for local testing
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const { email } = req.body;

    // Validate email format
    if (!email || typeof email !== 'string') {
      return res.status(400).json({
        message: 'Email is required'
      });
    }

    // Basic email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        message: 'Please enter a valid email address'
      });
    }

    // Prevent obvious spam/test emails
    const disposableDomains = ['tempmail.com', 'guerrillamail.com', 'mailinator.com'];
    const domain = email.split('@')[1].toLowerCase();
    if (disposableDomains.includes(domain)) {
      return res.status(400).json({
        message: 'Please use a permanent email address'
      });
    }

    // Get API credentials from environment variables
    const BREVO_API_KEY = process.env.BREVO_API_KEY;
    const BREVO_LIST_ID = process.env.BREVO_LIST_ID;

    // Check if environment variables are configured
    if (!BREVO_API_KEY || !BREVO_LIST_ID) {
      console.error('Brevo credentials not configured');
      return res.status(500).json({
        message: 'Email service not configured. Please try again later.'
      });
    }

    // Call Brevo API to add contact
    const brevoResponse = await fetch('https://api.brevo.com/v3/contacts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': BREVO_API_KEY
      },
      body: JSON.stringify({
        email: email.toLowerCase().trim(),
        listIds: [parseInt(BREVO_LIST_ID)],
        updateEnabled: false, // Don't update if already exists
        attributes: {
          SIGNUP_DATE: new Date().toISOString(),
          SOURCE: 'website'
        }
      })
    });

    const brevoData = await brevoResponse.json();

    // Handle different response scenarios
    if (brevoResponse.ok) {
      // Successfully added
      return res.status(200).json({
        success: true,
        message: 'Thanks! Check your email to confirm your subscription.'
      });
    } else if (brevoResponse.status === 400 && brevoData.code === 'duplicate_parameter') {
      // Email already subscribed - treat as success
      return res.status(200).json({
        success: true,
        message: 'You\'re already subscribed! Check your email for confirmation.'
      });
    } else {
      // Other Brevo API error
      console.error('Brevo API error:', brevoData);
      return res.status(500).json({
        message: 'Subscription failed. Please try again in a moment.'
      });
    }

  } catch (error) {
    console.error('Subscription error:', error);
    return res.status(500).json({
      message: 'An error occurred. Please try again later.'
    });
  }
}
