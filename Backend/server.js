import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { execSync } from 'child_process';
import http from 'http';
import axios from 'axios';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

console.log('🔧 Express app initialized');

// Connect to MongoDB
const connectDB = async () => {
    try {
        console.log('🔄 Attempting MongoDB connection...');
        // Use MongoDB Atlas connection string
        const connectionString = 'mongodb+srv://xyliophille06_db_user:3YzC2aCb7OKIVwml@cluster0.cd20ec4.mongodb.net/festivalhub?retryWrites=true&w=majority&appName=Cluster0&authSource=admin';
        await mongoose.connect(connectionString, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            serverSelectionTimeoutMS: 5000, // 5 second timeout
        });
        console.log('✅ MongoDB Atlas Connected Successfully');
        return true;
    } catch (error) {
        console.log('❌ MongoDB Connection Error:', error.message);
        console.log('💡 Make sure your IP is whitelisted in MongoDB Atlas');
        console.log('📝 Using in-memory data as fallback');
        return false;
    }
};

// Festival Schema
const festivalSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    date: {
        type: Date,
        required: true
    }
}, {
    timestamps: true
});

const Festival = mongoose.model('Festival', festivalSchema);

// Fallback in-memory data
const fallbackFestivals = [
    {
        _id: '1',
        name: "Holi",
        description: "Holi is a major Hindu festival celebrated as the Festival of Colours, Love and Spring. It celebrates the eternal and divine love of the deities Radha and Krishna. ",
        date: "2025-03-14"
    },
    {
        _id: '2',
        name: "Navratri",
        description: "Navaratri is an annual Hindu festival observed in honor of the goddess Durga, an aspect of Adi Parashakti, the supreme goddess. It spans over nine nights, first in the month of Chaitra, and again in the month of Ashvin.",
        date: "2025-09-26"
    },
    {
        _id: '3',
        name: "Diwali",
        description: "Diwali, also called Deepavali or Deepawali, is the Hindu festival of lights, with variations celebrated in other Indian religions such as Jainism and Sikhism. It symbolises the spiritual victory of Dharma over Adharma, light over darkness, good over evil, and knowledge over ignorance.",
        date: "2025-10-20"
    },
    {
        _id: '4',
        name: "Chhath Puja",
        description: "Chhath is an ancient Hindu festival, native to eastern India and southern Nepal. It is celebrated especially in the Indian states of Bihar, Jharkhand, and Eastern Uttar Pradesh; and Koshi, Gandaki, Bagmati, Lumbini and Madhesh provinces of Nepal.",
        date: "2025-10-25"
    },
    {
        _id: '5',
        name: "Raja Sankranti",
        description: "Raja is a quintessential festival of Odisha celebrated each year during the Odia month of Asadha (2nd week of June). Unique in many aspects, Raja is counted as one of the major agrarian festivals of the state. ",
        date: "2025-07-16"
    },
    {
        _id: '6',
        name: "Guru Nanak Gurpurab",
        description: "Guru Nanak Gurpurab is the celebration of the birth of Guru Nanak, the founder of Sikhism. It is observed with great fervor by Sikhs around the world.",
        date: "2025-11-05"
    },
    {
        _id: '7',
        name: "Eid al-Fitr",
        description: "Eid al-Fitr is the first of the two main festivals in Islam, the other being Eid al-Adha. It falls on the first day of Shawwal, the tenth month of the Islamic calendar. Eid al-Fitr is celebrated by Muslims worldwide as it marks the end of the month-long, dawn-to-dusk fasting during Ramadan.",
        date: "2025-04-10"
    },
    {
        _id: '8',
        name: "Christmas",
        description: "Christmas is an annual festival commemorating the birth of Jesus Christ, observed primarily on December 25 as a religious and cultural celebration among billions of people around the world.",
        date: "2025-12-25"
    }
];

// Zoom Meeting Configuration
const ZOOM_CONFIG = {
    // Mock mode - set to false when you have real Zoom credentials
    MOCK_MODE: true,

    // Real Zoom credentials (set these in your .env file)
    CLIENT_ID: process.env.ZOOM_CLIENT_ID || 'your_zoom_client_id',
    CLIENT_SECRET: process.env.ZOOM_CLIENT_SECRET || 'your_zoom_client_secret',
    ACCOUNT_ID: process.env.ZOOM_ACCOUNT_ID || 'your_zoom_account_id'
};

// Store Zoom access token
let zoomAccessToken = null;
let tokenExpiry = null;

// Function to get Zoom access token
async function getZoomAccessToken() {
    try {
        // If we have a valid token, return it
        if (zoomAccessToken && tokenExpiry && Date.now() < tokenExpiry) {
            return zoomAccessToken;
        }

        // Get new token
        const auth = Buffer.from(`${ZOOM_CONFIG.CLIENT_ID}:${ZOOM_CONFIG.CLIENT_SECRET}`).toString('base64');

        const response = await axios.post('https://zoom.us/oauth/token',
            `grant_type=account_credentials&account_id=${ZOOM_CONFIG.ACCOUNT_ID}`,
            {
                headers: {
                    'Authorization': `Basic ${auth}`,
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            }
        );

        zoomAccessToken = response.data.access_token;
        tokenExpiry = Date.now() + (response.data.expires_in * 1000) - 60000; // Subtract 1 minute for safety

        console.log('✅ Zoom access token obtained successfully');
        return zoomAccessToken;
    } catch (error) {
        console.error('❌ Error getting Zoom access token:', error.response?.data || error.message);
        throw new Error('Failed to authenticate with Zoom');
    }
}

// Create real Zoom meeting
async function createRealZoomMeeting(topic, duration = 60) {
    try {
        const accessToken = await getZoomAccessToken();

        const meetingPayload = {
            topic: topic || 'Virtual Festival Meeting',
            type: 2, // Scheduled meeting
            duration: duration,
            password: Math.random().toString(36).slice(-8),
            settings: {
                host_video: true,
                participant_video: true,
                join_before_host: true,
                mute_upon_entry: false,
                waiting_room: false,
                auto_recording: 'none'
            }
        };

        const response = await axios.post('https://api.zoom.us/v2/users/me/meetings',
            meetingPayload,
            {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        const meetingData = {
            id: response.data.id,
            join_url: response.data.join_url,
            start_url: response.data.start_url,
            password: response.data.password,
            topic: response.data.topic,
            duration: response.data.duration,
            created_at: response.data.created_at,
            type: 'real'
        };

        console.log(`✅ Real Zoom meeting created: ${meetingData.topic}`);
        return meetingData;

    } catch (error) {
        console.error('❌ Error creating real Zoom meeting:', error.response?.data || error.message);
        throw error;
    }
}

// Create mock Zoom meeting for testing
function createMockZoomMeeting(topic, duration = 60) {
    const mockId = `mock_${Date.now()}`;
    const mockPassword = Math.random().toString(36).slice(-8);

    const mockMeeting = {
        id: mockId,
        join_url: "https://zoom.us/test",
        start_url: `https://zoom.us/s/${mockId}?zak=mock_token`,
        password: mockPassword,
        topic: topic || 'Virtual Festival Meeting',
        duration: duration,
        created_at: new Date().toISOString(),
        type: 'mock',
        note: 'This is a mock Zoom meeting for testing purposes'
    };

    console.log(`🎥 Mock Zoom meeting created for: ${topic}`);
    console.log(`🔗 Join URL: ${mockMeeting.join_url}`);

    return mockMeeting;
}

// Routes
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'Server is running',
        database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
        zoom: ZOOM_CONFIG.MOCK_MODE ? 'Mock Mode' : 'Live Mode',
        timestamp: new Date().toISOString()
    });
});

app.get('/api/festivals', async (req, res) => {
    try {
        if (mongoose.connection.readyState === 1) {
            const festivals = await Festival.find().sort({ date: 1 });
            console.log(`📨 Sending ${festivals.length} festivals from MongoDB`);
            res.json(festivals);
        } else {
            console.log('📡 Using fallback data (MongoDB not connected)');
            res.json(fallbackFestivals);
        }
    } catch (error) {
        console.log('❌ Database error, using fallback data:', error.message);
        res.json(fallbackFestivals);
    }
});

// Zoom Meeting Endpoint
app.post('/api/create-zoom-meeting', async (req, res) => {
    try {
        const { topic, duration = 60 } = req.body;

        if (!topic) {
            return res.status(400).json({
                error: 'Topic is required',
                details: 'Please provide a topic for the meeting'
            });
        }

        let meetingData;

        if (ZOOM_CONFIG.MOCK_MODE) {
            // Use mock Zoom meetings
            meetingData = createMockZoomMeeting(topic, duration);
            console.log(`🎪 Using MOCK Zoom meeting for: ${topic}`);
        } else {
            // Use real Zoom meetings
            try {
                meetingData = await createRealZoomMeeting(topic, duration);
                console.log(`🎥 Using REAL Zoom meeting for: ${topic}`);
            } catch (zoomError) {
                console.log('🔄 Falling back to mock Zoom due to error:', zoomError.message);
                meetingData = createMockZoomMeeting(topic, duration);
            }
        }

        res.json(meetingData);

    } catch (error) {
        console.error('💥 Error in create-zoom-meeting:', error);

        // Fallback to mock meeting in case of any error
        const { topic, duration = 60 } = req.body;
        const fallbackMeeting = createMockZoomMeeting(topic, duration);

        res.json(fallbackMeeting);
    }
});

// Zoom Status Endpoint
app.get('/api/zoom-status', (req, res) => {
    res.json({
        status: ZOOM_CONFIG.MOCK_MODE ? 'mock' : 'live',
        mode: ZOOM_CONFIG.MOCK_MODE ? 'Demo Mode' : 'Live Mode',
        message: ZOOM_CONFIG.MOCK_MODE
            ? 'Using mock Zoom meetings for testing'
            : 'Using real Zoom meetings',
        timestamp: new Date().toISOString()
    });
});

// Test Zoom Configuration Endpoint
app.get('/api/zoom-test', async (req, res) => {
    try {
        if (ZOOM_CONFIG.MOCK_MODE) {
            res.json({
                status: 'mock',
                message: 'Zoom is in mock mode. Set MOCK_MODE=false and add real credentials to use live Zoom.',
                config: {
                    client_id: ZOOM_CONFIG.CLIENT_ID === 'your_zoom_client_id' ? 'Not set' : 'Set',
                    client_secret: ZOOM_CONFIG.CLIENT_SECRET === 'your_zoom_client_secret' ? 'Not set' : 'Set',
                    account_id: ZOOM_CONFIG.ACCOUNT_ID === 'your_zoom_account_id' ? 'Not set' : 'Set'
                }
            });
        } else {
            // Test real Zoom connection
            const token = await getZoomAccessToken();
            res.json({
                status: 'live',
                message: 'Zoom configuration is valid',
                token_status: 'Valid'
            });
        }
    } catch (error) {
        res.status(500).json({
            status: 'error',
            message: 'Zoom configuration test failed',
            error: error.message
        });
    }
});

app.get('/api/test', (req, res) => {
    res.json({
        message: 'BACKEND API IS WORKING!',
        database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
        zoom: ZOOM_CONFIG.MOCK_MODE ? 'Mock Mode' : 'Live Mode',
        timestamp: new Date().toISOString()
    });
});

app.get('/', (req, res) => {
    res.json({
        message: 'Virtual Festival Hub API',
        status: 'Running',
        database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
        zoom: ZOOM_CONFIG.MOCK_MODE ? 'Mock Mode' : 'Live Mode',
        endpoints: {
            health: '/api/health',
            festivals: '/api/festivals',
            create_zoom: '/api/create-zoom-meeting (POST)',
            zoom_status: '/api/zoom-status',
            zoom_test: '/api/zoom-test'
        },
        timestamp: new Date().toISOString()
    });
});

// SIMPLIFIED: Use fixed port with fallback
const startServer = async () => {
    try {
        const PREFERRED_PORTS = [5001, 5002, 5003, 5000];
        let selectedPort = null;

        // Try preferred ports first
        for (const port of PREFERRED_PORTS) {
            try {
                const isAvailable = await new Promise((resolve) => {
                    const testServer = http.createServer();
                    testServer.listen(port, () => {
                        testServer.close(() => resolve(true));
                    });
                    testServer.on('error', () => resolve(false));
                });

                if (isAvailable) {
                    selectedPort = port;
                    console.log(`📍 Using fixed port: ${selectedPort}`);
                    break;
                }
            } catch (error) {
                continue;
            }
        }

        // If no preferred port available, use system-assigned
        if (!selectedPort) {
            selectedPort = 0;
            console.log('🔀 No fixed port available, using system-assigned port');
        }

        console.log('🚀 Starting server on port:', selectedPort);

        // Connect to database
        const dbConnected = await connectDB();

        // Start the server
        const server = app.listen(selectedPort, () => {
            const actualPort = server.address().port;
            console.log(`\n🎉 SERVER STARTED SUCCESSFULLY!`);
            console.log(`✅ Server running on http://localhost:${actualPort}`);
            console.log(`🔗 Health check: http://localhost:${actualPort}/api/health`);
            console.log(`🎊 Festivals API: http://localhost:${actualPort}/api/festivals`);
            console.log(`🎥 Zoom API: http://localhost:${actualPort}/api/create-zoom-meeting`);
            console.log(`📱 Frontend should proxy to: http://localhost:${actualPort}`);
            console.log(`🗄️ Database status: ${dbConnected ? 'CONNECTED' : 'DISCONNECTED'}`);
            console.log(`🎪 Zoom mode: ${ZOOM_CONFIG.MOCK_MODE ? 'MOCK MODE' : 'LIVE MODE'}`);

            if (ZOOM_CONFIG.MOCK_MODE) {
                console.log(`\n💡 Zoom is in MOCK MODE - meetings will use Zoom test links`);
                console.log(`   To use real Zoom meetings:`);
                console.log(`   1. Set MOCK_MODE: false in server.js`);
                console.log(`   2. Add real Zoom credentials to .env file`);
                console.log(`   3. Restart the server`);
            }

            if (!dbConnected) {
                console.log(`\n💡 To fix MongoDB connection:`);
                console.log(`   1. Go to MongoDB Atlas → Security → Network Access`);
                console.log(`   2. Click "Add IP Address"`);
                console.log(`   3. Select "Allow Access from Anywhere" (0.0.0.0/0)`);
                console.log(`   4. Click "Confirm"`);
                console.log(`   5. Wait 1-2 minutes for changes to take effect`);
            }
        });

        // Handle server errors
        server.on('error', (error) => {
            console.log('💥 Server error:', error.message);
            if (error.code === 'EADDRINUSE') {
                console.log('🔄 Port in use, trying fallback port 5002...');
                const fallbackServer = app.listen(5002, () => {
                    console.log(`✅ Server running on http://localhost:5002`);
                });
            }
        });

        // Handle process cleanup on exit
        process.on('SIGINT', () => {
            console.log('\n🛑 Shutting down server gracefully...');
            server.close(() => {
                console.log('✅ Server closed');
                process.exit(0);
            });
        });

    } catch (error) {
        console.log('💥 Failed to start server:', error.message);
        // Last resort - use port 5001 directly
        const server = app.listen(5001, () => {
            console.log(`🎉 Server started on port 5001`);
            console.log(`✅ Access at: http://localhost:5002`);
        });
    }
};

// Start the application directlys
startServer();