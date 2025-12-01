const express = require('express');
const router = express.Router();
const dosService = require('../services/dosService');
const logger = require('../utils/logger');

// Get attack history
router.get('/history', (req, res) => {
  try {
    const { page = 1, limit = 20, type, status } = req.query;
    
    let attacks = dosService.attackHistory;
    
    // Filter by type if specified
    if (type) {
      attacks = attacks.filter(attack => attack.type === type);
    }
    
    // Filter by status if specified
    if (status) {
      attacks = attacks.filter(attack => attack.status === status);
    }
    
    // Sort by start time (most recent first)
    attacks.sort((a, b) => new Date(b.startTime) - new Date(a.startTime));
    
    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedAttacks = attacks.slice(startIndex, endIndex);
    
    res.json({
      success: true,
      data: {
        attacks: paginatedAttacks.map(attack => dosService.sanitizeAttackForClient(attack)),
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(attacks.length / limit),
          totalItems: attacks.length,
          itemsPerPage: parseInt(limit)
        }
      }
    });

  } catch (error) {
    logger.error('Error getting attack history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get attack history'
    });
  }
});

// Get detailed attack analytics
router.get('/attack/:attackId/details', (req, res) => {
  try {
    const { attackId } = req.params;
    const attack = dosService.getAttackStatus(attackId);
    
    if (!attack) {
      return res.status(404).json({
        success: false,
        message: 'Attack not found'
      });
    }

    // Calculate additional metrics
    const duration = attack.endTime ? 
      attack.endTime.getTime() - attack.startTime.getTime() : 
      Date.now() - attack.startTime.getTime();
    
    const requestsPerSecond = attack.requests ? (attack.requests / (duration / 1000)).toFixed(2) : 0;
    const errorRate = attack.requests ? ((attack.errors / attack.requests) * 100).toFixed(2) : 0;
    const successRate = attack.requests ? (((attack.requests - attack.errors) / attack.requests) * 100).toFixed(2) : 0;

    res.json({
      success: true,
      data: {
        ...attack,
        analytics: {
          duration,
          requestsPerSecond: parseFloat(requestsPerSecond),
          errorRate: parseFloat(errorRate),
          successRate: parseFloat(successRate),
          bytesPerSecond: attack.bytesTransferred ? (attack.bytesTransferred / (duration / 1000)).toFixed(2) : 0
        }
      }
    });

  } catch (error) {
    logger.error('Error getting attack details:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get attack details'
    });
  }
});

// Get system performance metrics
router.get('/system', (req, res) => {
  try {
    const stats = dosService.getSystemStats();
    
    // Add additional system metrics
    const systemMetrics = {
      ...stats,
      cpu: process.cpuUsage(),
      platform: process.platform,
      nodeVersion: process.version,
      timestamp: new Date().toISOString()
    };

    res.json({
      success: true,
      data: systemMetrics
    });

  } catch (error) {
    logger.error('Error getting system metrics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get system metrics'
    });
  }
});

// Get attack statistics summary
router.get('/summary', (req, res) => {
  try {
    const { timeframe = '24h' } = req.query;
    
    // Calculate time boundary
    let timeBoundary = new Date();
    switch (timeframe) {
      case '1h':
        timeBoundary.setHours(timeBoundary.getHours() - 1);
        break;
      case '24h':
        timeBoundary.setDate(timeBoundary.getDate() - 1);
        break;
      case '7d':
        timeBoundary.setDate(timeBoundary.getDate() - 7);
        break;
      case '30d':
        timeBoundary.setDate(timeBoundary.getDate() - 30);
        break;
      default:
        timeBoundary.setDate(timeBoundary.getDate() - 1);
    }

    // Filter attacks by timeframe
    const recentAttacks = dosService.attackHistory.filter(
      attack => new Date(attack.startTime) >= timeBoundary
    );

    // Calculate summary statistics
    const summary = {
      totalAttacks: recentAttacks.length,
      attacksByType: {},
      totalRequests: 0,
      totalBytes: 0,
      averageDuration: 0,
      successfulAttacks: 0,
      failedAttacks: 0
    };

    let totalDuration = 0;

    recentAttacks.forEach(attack => {
      // Count by type
      summary.attacksByType[attack.type] = (summary.attacksByType[attack.type] || 0) + 1;
      
      // Sum requests and bytes
      summary.totalRequests += attack.requests || attack.packetsSent || 0;
      summary.totalBytes += attack.bytesTransferred || 0;
      
      // Calculate duration
      const duration = attack.endTime ? 
        attack.endTime.getTime() - attack.startTime.getTime() : 
        Date.now() - attack.startTime.getTime();
      totalDuration += duration;
      
      // Success/failure
      if (attack.errors < (attack.requests || attack.packetsSent || 1) / 2) {
        summary.successfulAttacks++;
      } else {
        summary.failedAttacks++;
      }
    });

    summary.averageDuration = recentAttacks.length > 0 ? 
      Math.round(totalDuration / recentAttacks.length) : 0;

    res.json({
      success: true,
      data: {
        timeframe,
        summary,
        recentAttacks: recentAttacks.slice(0, 10).map(attack => 
          dosService.sanitizeAttackForClient(attack)
        )
      }
    });

  } catch (error) {
    logger.error('Error getting analytics summary:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get analytics summary'
    });
  }
});

// Export attack report
router.get('/export', (req, res) => {
  try {
    const { format = 'json', attackId } = req.query;
    
    let data;
    if (attackId) {
      data = dosService.getAttackStatus(attackId);
      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'Attack not found'
        });
      }
    } else {
      data = {
        systemStats: dosService.getSystemStats(),
        activeAttacks: dosService.getActiveAttacks(),
        attackHistory: dosService.attackHistory.map(attack => 
          dosService.sanitizeAttackForClient(attack)
        )
      };
    }

    if (format === 'json') {
      res.json({
        success: true,
        data,
        exportedAt: new Date().toISOString()
      });
    } else if (format === 'csv') {
      // Simple CSV export for attacks
      const attacks = attackId ? [data] : data.attackHistory || [];
      const csvHeaders = 'ID,Type,Target,Username,Start Time,End Time,Status,Requests,Errors,Bytes\n';
      const csvRows = attacks.map(attack => 
        `${attack.id},${attack.type},${attack.target},${attack.username},${attack.startTime},${attack.endTime || ''},${attack.status},${attack.requests || 0},${attack.errors || 0},${attack.bytesTransferred || 0}`
      ).join('\n');
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=section8-report.csv');
      res.send(csvHeaders + csvRows);
    } else {
      res.status(400).json({
        success: false,
        message: 'Unsupported format. Use json or csv.'
      });
    }

  } catch (error) {
    logger.error('Error exporting report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export report'
    });
  }
});

module.exports = router;
