const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const dosService = require('../services/dosService');
const logger = require('../utils/logger');
const { adminMiddleware } = require('../middleware/auth');

// Get all active attacks
router.get('/attacks', (req, res) => {
  try {
    const attacks = dosService.getActiveAttacks();
    res.json({
      success: true,
      data: attacks
    });
  } catch (error) {
    logger.error('Error getting attacks:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get attacks'
    });
  }
});

// Start HTTP flood attack
router.post('/http-flood', [
  body('target').isURL().withMessage('Valid target URL is required'),
  body('threads').isInt().withMessage('Threads must be a valid integer'),
  body('duration').isInt().withMessage('Duration must be a valid integer'),
  body('requestsPerSecond').isInt().withMessage('Requests per second must be a valid integer')
], async (req, res) => {
  try {
    logger.info('HTTP Flood request received:', { body: req.body, user: req.user });
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      logger.warn('Validation errors:', errors.array());
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { target, threads, duration, requestsPerSecond, headers } = req.body;

    const attackId = await dosService.startHttpFlood({
      target,
      threads,
      duration,
      requestsPerSecond,
      headers: headers || {},
      userId: req.user.id,
      username: req.user.username
    });

    logger.info(`HTTP flood attack started by ${req.user.username} against ${target}`);

    res.json({
      success: true,
      message: 'HTTP flood attack started',
      data: { attackId }
    });

  } catch (error) {
    logger.error('Error starting HTTP flood:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to start attack'
    });
  }
});

// Start SYN flood attack (simulation)
router.post('/syn-flood', [
  body('target').isIP().withMessage('Valid target IP is required'),
  body('port').isInt().withMessage('Port must be a valid integer'),
  body('packets').isInt().withMessage('Packets must be a valid integer'),
  body('duration').isInt().withMessage('Duration must be a valid integer')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { target, port, packets, duration } = req.body;

    const attackId = await dosService.startSynFlood({
      target,
      port,
      packets,
      duration,
      userId: req.user.id,
      username: req.user.username
    });

    logger.info(`SYN flood attack started by ${req.user.username} against ${target}:${port}`);

    res.json({
      success: true,
      message: 'SYN flood attack started',
      data: { attackId }
    });

  } catch (error) {
    logger.error('Error starting SYN flood:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to start attack'
    });
  }
});

// Start UDP flood attack (simulation)
router.post('/udp-flood', [
  body('target').isIP().withMessage('Valid target IP is required'),
  body('port').isInt().withMessage('Port must be a valid integer'),
  body('packets').isInt().withMessage('Packets must be a valid integer'),
  body('packetSize').isInt().withMessage('Packet size must be a valid integer'),
  body('duration').isInt().withMessage('Duration must be a valid integer')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { target, port, packets, packetSize, duration } = req.body;

    const attackId = await dosService.startUdpFlood({
      target,
      port,
      packets,
      packetSize,
      duration,
      userId: req.user.id,
      username: req.user.username
    });

    logger.info(`UDP flood attack started by ${req.user.username} against ${target}:${port}`);

    res.json({
      success: true,
      message: 'UDP flood attack started',
      data: { attackId }
    });

  } catch (error) {
    logger.error('Error starting UDP flood:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to start attack'
    });
  }
});

// Stop attack
router.post('/stop/:attackId', async (req, res) => {
  try {
    const { attackId } = req.params;
    const success = await dosService.stopAttack(attackId, req.user.id);

    if (!success) {
      return res.status(404).json({
        success: false,
        message: 'Attack not found or already stopped'
      });
    }

    logger.info(`Attack ${attackId} stopped by ${req.user.username}`);

    res.json({
      success: true,
      message: 'Attack stopped successfully'
    });

  } catch (error) {
    logger.error('Error stopping attack:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to stop attack'
    });
  }
});

// Get attack status
router.get('/attack/:attackId', (req, res) => {
  try {
    const { attackId } = req.params;
    const attack = dosService.getAttackStatus(attackId);

    if (!attack) {
      return res.status(404).json({
        success: false,
        message: 'Attack not found'
      });
    }

    res.json({
      success: true,
      data: attack
    });

  } catch (error) {
    logger.error('Error getting attack status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get attack status'
    });
  }
});

// Emergency stop all attacks (admin only)
router.post('/emergency-stop', adminMiddleware, async (req, res) => {
  try {
    const stopped = await dosService.emergencyStopAll();

    logger.warn(`Emergency stop triggered by admin ${req.user.username}, stopped ${stopped} attacks`);

    res.json({
      success: true,
      message: `Emergency stop completed. Stopped ${stopped} attacks.`,
      data: { attacksStopped: stopped }
    });

  } catch (error) {
    logger.error('Error in emergency stop:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to execute emergency stop'
    });
  }
});

// Get attack statistics
router.get('/stats', (req, res) => {
  try {
    const stats = dosService.getSystemStats();
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    logger.error('Error getting stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get statistics'
    });
  }
});

module.exports = router;
