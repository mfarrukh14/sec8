# Section8 Backend

A comprehensive DOS (Denial of Service) testing tool backend for penetration testing and security research purposes.

## ⚠️ IMPORTANT DISCLAIMER

This tool is designed for **EDUCATIONAL and AUTHORIZED TESTING PURPOSES ONLY**. 

- Only use this tool against systems you own or have explicit written permission to test
- Unauthorized DOS attacks are illegal and may result in severe legal consequences
- The developers are not responsible for any misuse of this tool
- Always follow responsible disclosure practices
- Respect rate limits and target server resources

## Features

- **HTTP Flood Attacks**: Configurable HTTP request flooding
- **SYN Flood Simulation**: TCP SYN packet flooding simulation
- **UDP Flood Attacks**: UDP packet flooding for stress testing
- **Real-time Monitoring**: Live attack metrics and system monitoring
- **Authentication & Authorization**: JWT-based security
- **Rate Limiting**: Built-in protection against abuse
- **Comprehensive Logging**: Detailed attack and system logs
- **Analytics Dashboard**: Attack statistics and performance metrics
- **WebSocket Support**: Real-time updates to frontend clients

## Installation

1. Clone the repository:
```bash
cd Section8/backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Start the development server:
```bash
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration  
- `GET /api/auth/verify` - Verify JWT token

### DOS Operations
- `GET /api/dos/attacks` - Get active attacks
- `POST /api/dos/http-flood` - Start HTTP flood attack
- `POST /api/dos/syn-flood` - Start SYN flood attack
- `POST /api/dos/udp-flood` - Start UDP flood attack
- `POST /api/dos/stop/:attackId` - Stop specific attack
- `POST /api/dos/emergency-stop` - Emergency stop all attacks (admin)
- `GET /api/dos/attack/:attackId` - Get attack status
- `GET /api/dos/stats` - Get system statistics

### Analytics
- `GET /api/analytics/history` - Get attack history
- `GET /api/analytics/attack/:attackId/details` - Get detailed attack analytics
- `GET /api/analytics/system` - Get system performance metrics
- `GET /api/analytics/summary` - Get attack statistics summary
- `GET /api/analytics/export` - Export attack reports

## Security Features

- JWT Authentication
- Rate limiting (configurable)
- Request validation
- Target whitelisting (safety feature)
- Comprehensive audit logging
- Role-based access control
- Emergency stop functionality

## Configuration

Key environment variables:

- `PORT`: Server port (default: 3001)
- `JWT_SECRET`: Secret key for JWT tokens
- `CORS_ORIGIN`: Allowed frontend origin
- `MAX_CONCURRENT_ATTACKS`: Maximum concurrent attacks per user
- `MAX_ATTACK_DURATION`: Maximum attack duration in milliseconds
- `WHITELIST_DOMAINS`: Comma-separated list of allowed target domains

## Default Users

For development/testing:
- **Admin**: username: `admin`, password: `password`
- **Tester**: username: `tester`, password: `password`

## Legal and Ethical Use

This tool is intended for:
- Penetration testing with proper authorization
- Security research in controlled environments
- Educational purposes and learning
- Load testing your own infrastructure

**DO NOT USE** for:
- Attacking systems without permission
- Malicious activities
- Causing service disruption to unauthorized targets

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License - see LICENSE file for details.
