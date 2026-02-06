/**
 * Reports Controller
 * Handles HTTP requests for admin reports and analytics
 * 
 * **Validates: Requirements 9.1-9.7, 14.1, 15.1, 15.3**
 */

import { Request, Response } from 'express';
import { reportsService } from '../services/reports.service';
import { cacheService } from '../services/cache.service';
import { logger } from '../utils/logger';

/**
 * Reports Controller Class
 * All endpoints require authentication and admin role
 */
export class ReportsController {
  /**
   * GET /api/v1/reports/overview
   * Get overview statistics for the admin dashboard
   * 
   * **Validates: Requirements 9.1, 15.3**
   * 
   * @param req Express request
   * @param res Express response
   */
  async getOverview(_req: Request, res: Response): Promise<void> {
    try {
      logger.info('Fetching overview statistics');

      // Check cache first
      const cacheKey = 'reports:overview';
      const cachedData = cacheService.get(cacheKey);

      if (cachedData) {
        logger.info('Returning cached overview statistics');
        res.status(200).json({
          success: true,
          data: cachedData,
          cached: true,
        });
        return;
      }

      // Fetch fresh data
      const stats = await reportsService.getOverviewStats();

      // Cache for 5 minutes
      cacheService.set(cacheKey, stats, 5 * 60 * 1000);

      logger.info('Overview statistics fetched successfully');
      res.status(200).json({
        success: true,
        data: stats,
        cached: false,
      });
    } catch (error) {
      logger.error('Error fetching overview statistics', {
        details: { error: error instanceof Error ? error.message : 'Unknown error' },
      });
      res.status(500).json({
        success: false,
        message: 'Error al obtener estadísticas generales',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * GET /api/v1/reports/students
   * Get detailed student reports with optional filtering and sorting
   * Query params: courseId, sortBy, order, page, limit
   * 
   * **Validates: Requirements 9.2, 15.1, 15.3**
   * **Property 17: Pagination Correctness**
   * 
   * @param req Express request
   * @param res Express response
   */
  async getStudentsReport(req: Request, res: Response): Promise<void> {
    try {
      const { courseId, sortBy, order, page = '1', limit = '50' } = req.query;

      logger.info('Fetching student reports', {
        details: { courseId, sortBy, order, page, limit },
      });

      // Validate pagination parameters
      const pageNum = parseInt(page as string, 10);
      const limitNum = parseInt(limit as string, 10);

      if (isNaN(pageNum) || pageNum < 1) {
        res.status(400).json({
          success: false,
          message: 'Invalid page number',
        });
        return;
      }

      if (isNaN(limitNum) || limitNum < 1 || limitNum > 1000) {
        res.status(400).json({
          success: false,
          message: 'Invalid limit (must be between 1 and 1000)',
        });
        return;
      }

      // Validate sortBy parameter
      const validSortFields = ['name', 'progress', 'grade', 'exercises', 'studyTime'];
      if (sortBy && !validSortFields.includes(sortBy as string)) {
        res.status(400).json({
          success: false,
          message: `Invalid sortBy field. Must be one of: ${validSortFields.join(', ')}`,
        });
        return;
      }

      // Validate order parameter
      if (order && order !== 'ASC' && order !== 'DESC') {
        res.status(400).json({
          success: false,
          message: 'Invalid order. Must be ASC or DESC',
        });
        return;
      }

      // Build cache key with filters
      const cacheKey = `reports:students:${courseId || 'all'}:${sortBy || 'none'}:${order || 'ASC'}:${page}:${limit}`;
      const cachedData = cacheService.get(cacheKey);

      if (cachedData) {
        logger.info('Returning cached student reports');
        res.status(200).json({
          success: true,
          ...cachedData,
          cached: true,
        });
        return;
      }

      // Fetch data with filters
      const filters: any = {};
      if (courseId) filters.courseId = courseId as string;
      if (sortBy) filters.sortBy = sortBy as string;
      if (order) filters.order = order as 'ASC' | 'DESC';

      const allReports = await reportsService.getStudentReports(filters);

      // Apply pagination
      const startIndex = (pageNum - 1) * limitNum;
      const endIndex = startIndex + limitNum;
      const paginatedReports = allReports.slice(startIndex, endIndex);

      const responseData = {
        data: paginatedReports,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: allReports.length,
          totalPages: Math.ceil(allReports.length / limitNum),
        },
      };

      // Cache for 5 minutes
      cacheService.set(cacheKey, responseData, 5 * 60 * 1000);

      logger.info('Student reports fetched successfully', {
        details: {
          count: paginatedReports.length,
          total: allReports.length,
        },
      });

      res.status(200).json({
        success: true,
        ...responseData,
        cached: false,
      });
    } catch (error) {
      logger.error('Error fetching student reports', {
        details: { error: error instanceof Error ? error.message : 'Unknown error' },
      });
      res.status(500).json({
        success: false,
        message: 'Error al obtener reportes de estudiantes',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * GET /api/v1/reports/courses
   * Get detailed course reports
   * Query params: page, limit
   * 
   * **Validates: Requirements 9.3, 15.1, 15.3**
   * 
   * @param req Express request
   * @param res Express response
   */
  async getCoursesReport(req: Request, res: Response): Promise<void> {
    try {
      const { page = '1', limit = '50' } = req.query;

      logger.info('Fetching course reports', { details: { page, limit } });

      // Validate pagination parameters
      const pageNum = parseInt(page as string, 10);
      const limitNum = parseInt(limit as string, 10);

      if (isNaN(pageNum) || pageNum < 1) {
        res.status(400).json({
          success: false,
          message: 'Invalid page number',
        });
        return;
      }

      if (isNaN(limitNum) || limitNum < 1 || limitNum > 1000) {
        res.status(400).json({
          success: false,
          message: 'Invalid limit (must be between 1 and 1000)',
        });
        return;
      }

      // Build cache key
      const cacheKey = `reports:courses:${page}:${limit}`;
      const cachedData = cacheService.get(cacheKey);

      if (cachedData) {
        logger.info('Returning cached course reports');
        res.status(200).json({
          success: true,
          ...cachedData,
          cached: true,
        });
        return;
      }

      // Fetch data
      const allReports = await reportsService.getCourseReports();

      // Apply pagination
      const startIndex = (pageNum - 1) * limitNum;
      const endIndex = startIndex + limitNum;
      const paginatedReports = allReports.slice(startIndex, endIndex);

      const responseData = {
        data: paginatedReports,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: allReports.length,
          totalPages: Math.ceil(allReports.length / limitNum),
        },
      };

      // Cache for 5 minutes
      cacheService.set(cacheKey, responseData, 5 * 60 * 1000);

      logger.info('Course reports fetched successfully', {
        details: {
          count: paginatedReports.length,
          total: allReports.length,
        },
      });

      res.status(200).json({
        success: true,
        ...responseData,
        cached: false,
      });
    } catch (error) {
      logger.error('Error fetching course reports', {
        details: { error: error instanceof Error ? error.message : 'Unknown error' },
      });
      res.status(500).json({
        success: false,
        message: 'Error al obtener reportes de cursos',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * GET /api/v1/reports/exercises
   * Get detailed exercise reports
   * Query params: page, limit
   * 
   * **Validates: Requirements 9.4, 15.1, 15.3**
   * 
   * @param req Express request
   * @param res Express response
   */
  async getExercisesReport(req: Request, res: Response): Promise<void> {
    try {
      const { page = '1', limit = '50' } = req.query;

      logger.info('Fetching exercise reports', { details: { page, limit } });

      // Validate pagination parameters
      const pageNum = parseInt(page as string, 10);
      const limitNum = parseInt(limit as string, 10);

      if (isNaN(pageNum) || pageNum < 1) {
        res.status(400).json({
          success: false,
          message: 'Invalid page number',
        });
        return;
      }

      if (isNaN(limitNum) || limitNum < 1 || limitNum > 1000) {
        res.status(400).json({
          success: false,
          message: 'Invalid limit (must be between 1 and 1000)',
        });
        return;
      }

      // Build cache key
      const cacheKey = `reports:exercises:${page}:${limit}`;
      const cachedData = cacheService.get(cacheKey);

      if (cachedData) {
        logger.info('Returning cached exercise reports');
        res.status(200).json({
          success: true,
          ...cachedData,
          cached: true,
        });
        return;
      }

      // Fetch data
      const allReports = await reportsService.getExerciseReports();

      // Apply pagination
      const startIndex = (pageNum - 1) * limitNum;
      const endIndex = startIndex + limitNum;
      const paginatedReports = allReports.slice(startIndex, endIndex);

      const responseData = {
        data: paginatedReports,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: allReports.length,
          totalPages: Math.ceil(allReports.length / limitNum),
        },
      };

      // Cache for 5 minutes
      cacheService.set(cacheKey, responseData, 5 * 60 * 1000);

      logger.info('Exercise reports fetched successfully', {
        details: {
          count: paginatedReports.length,
          total: allReports.length,
        },
      });

      res.status(200).json({
        success: true,
        ...responseData,
        cached: false,
      });
    } catch (error) {
      logger.error('Error fetching exercise reports', {
        details: { error: error instanceof Error ? error.message : 'Unknown error' },
      });
      res.status(500).json({
        success: false,
        message: 'Error al obtener reportes de ejercicios',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * GET /api/v1/reports/export
   * Export report data in CSV or JSON format
   * Query params: type (students|courses|exercises|overview), format (csv|json), courseId, sortBy, order
   * 
   * **Validates: Requirements 9.5, 9.7**
   * 
   * @param req Express request
   * @param res Express response
   */
  async exportReport(req: Request, res: Response): Promise<void> {
    try {
      const { type, format, courseId, sortBy, order } = req.query;

      logger.info('Exporting report', {
        details: { type, format, courseId, sortBy, order },
      });

      // Validate required parameters
      if (!type || !format) {
        res.status(400).json({
          success: false,
          message: 'Missing required parameters: type and format',
        });
        return;
      }

      // Validate type
      const validTypes = ['students', 'courses', 'exercises', 'overview'];
      if (!validTypes.includes(type as string)) {
        res.status(400).json({
          success: false,
          message: `Invalid type. Must be one of: ${validTypes.join(', ')}`,
        });
        return;
      }

      // Validate format
      if (format !== 'csv' && format !== 'json') {
        res.status(400).json({
          success: false,
          message: 'Invalid format. Must be csv or json',
        });
        return;
      }

      // Fetch data based on type
      let data: any[];
      let filters: any = {};

      if (type === 'students') {
        if (courseId) filters.courseId = courseId as string;
        if (sortBy) filters.sortBy = sortBy as string;
        if (order) filters.order = order as 'ASC' | 'DESC';
        data = await reportsService.getStudentReports(filters);
      } else if (type === 'courses') {
        data = await reportsService.getCourseReports();
      } else if (type === 'exercises') {
        data = await reportsService.getExerciseReports();
      } else if (type === 'overview') {
        const stats = await reportsService.getOverviewStats();
        data = [stats]; // Wrap in array for export
      } else {
        res.status(400).json({
          success: false,
          message: 'Invalid report type',
        });
        return;
      }

      // Generate export
      let exportContent: string;
      let contentType: string;
      let filename: string;

      if (format === 'csv') {
        exportContent = await reportsService.exportToCSV(data, type as string, filters);
        contentType = 'text/csv';
        filename = `${type}-report-${new Date().toISOString().split('T')[0]}.csv`;
      } else {
        exportContent = await reportsService.exportToJSON(data, type as string, filters);
        contentType = 'application/json';
        filename = `${type}-report-${new Date().toISOString().split('T')[0]}.json`;
      }

      logger.info('Report exported successfully', {
        details: { type, format, recordCount: data.length },
      });

      // Set headers for file download
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.status(200).send(exportContent);
    } catch (error) {
      logger.error('Error exporting report', {
        details: { error: error instanceof Error ? error.message : 'Unknown error' },
      });
      res.status(500).json({
        success: false,
        message: 'Error al exportar reporte',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
}

// Export singleton instance
export const reportsController = new ReportsController();
