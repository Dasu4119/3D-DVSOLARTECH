// Minimal Express server - works without npm dependencies
import http from 'http';
import url from 'url';

const PORT = process.env.PORT || 3000;

// In-memory database
const db = {
  users: [
    { id: '1', name: 'Demo User', email: 'demo@solar.com', password: 'hashed_demo123' }
  ],
  projects: [
    {
      id: '1',
      title: 'San Francisco Solar Array',
      description: 'Residential solar installation',
      location: 'San Francisco, CA',
      latitude: 37.7749,
      longitude: -122.4194,
      arrayType: 'residential',
      status: 'active',
      userId: '1',
      designs: [
        {
          id: 'd1',
          name: 'Main Design',
          panelCount: 24,
          tiltAngle: 35,
          azimuth: 180,
          estimatedProduction: 12000
        }
      ]
    },
    {
      id: '2',
      title: 'New York Commercial',
      description: 'Commercial solar installation',
      location: 'New York, NY',
      latitude: 40.7128,
      longitude: -74.0060,
      arrayType: 'commercial',
      status: 'draft',
      userId: '1',
      designs: []
    }
  ]
};

// Simple router
const routes = {
  'GET': {
    '/health': () => ({ status: 'ok', timestamp: new Date().toISOString() }),
    '/api/v1/projects': () => db.projects,
    '/api/v1/projects/1': () => db.projects[0]
  },
  'POST': {
    '/api/v1/auth/login': (body) => ({
      message: 'Login successful',
      user: { id: '1', email: 'demo@solar.com', name: 'Demo User' },
      token: 'demo-jwt-token-' + Date.now()
    }),
    '/api/v1/auth/register': (body) => ({
      message: 'User created successfully',
      token: 'new-token-' + Date.now()
    }),
    '/api/v1/projects': (body) => ({
      id: 'new-' + Date.now(),
      ...body,
      userId: '1'
    }),
    '/api/v1/ai/analyze': () => ({
      question: 'Solar optimization',
      analysis: 'Based on your configuration, we recommend: 1) Increase panel count by 15%, 2) Adjust tilt to 35°, 3) Add battery storage system'
    })
  }
};

const server = http.createServer((req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  // Handle requests
  let responseData = null;
  let statusCode = 404;

  if (routes[method] && routes[method][pathname]) {
    statusCode = 200;
    responseData = routes[method][pathname]();
  } else if (pathname === '/') {
    statusCode = 200;
    responseData = {
      status: 'Solar Platform API Running',
      version: '1.0.0',
      endpoints: {
        auth: ['/api/v1/auth/login', '/api/v1/auth/register'],
        projects: ['/api/v1/projects'],
        ai: ['/api/v1/ai/analyze'],
        health: '/health'
      }
    };
  }

  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(responseData || { error: 'Not found' }));
});

server.listen(PORT, () => {
  console.log('\n┌─────────────────────────────────────────┐');
  console.log('│  ☀️ Solar Platform Backend - LIVE 🔴     │');
  console.log('└─────────────────────────────────────────┘\n');
  console.log(`✅ Server running at http://localhost:${PORT}`);
  console.log(`📊 API Health: http://localhost:${PORT}/health`);
  console.log(`📁 Projects: http://localhost:${PORT}/api/v1/projects`);
  console.log(`🔐 Login: POST http://localhost:${PORT}/api/v1/auth/login`);
  console.log(`🤖 AI: POST http://localhost:${PORT}/api/v1/ai/analyze`);
  console.log('\n💡 Try in terminal:');
  console.log(`   curl http://localhost:${PORT}/health`);
  console.log(`   curl http://localhost:${PORT}/api/v1/projects\n`);
});

export default server;
