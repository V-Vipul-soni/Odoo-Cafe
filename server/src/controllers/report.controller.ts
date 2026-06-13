import { Request, Response } from 'express';
import { reportService } from '../services/report.service';
import { sendSuccess, sendError } from '../utils/response';

type ReportRange = 'today' | 'week';

function getRange(req: Request): ReportRange {
  const range = req.query.range as string;
  if (range === 'week') return 'week';
  return 'today';
}

export const getSummary = async (req: Request, res: Response) => {
  try {
    const range = getRange(req);
    const data = await reportService.getSummary(range);
    sendSuccess(res, data);
  } catch (error) {
    console.error('Error fetching summary report:', error);
    sendError(res, 'Failed to fetch summary report', 500);
  }
};

export const getTopProducts = async (req: Request, res: Response) => {
  try {
    const range = getRange(req);
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
    const data = await reportService.getTopProducts(range, limit);
    sendSuccess(res, data);
  } catch (error) {
    console.error('Error fetching top products:', error);
    sendError(res, 'Failed to fetch top products report', 500);
  }
};

export const getTopCategories = async (req: Request, res: Response) => {
  try {
    const range = getRange(req);
    const data = await reportService.getTopCategories(range);
    sendSuccess(res, data);
  } catch (error) {
    console.error('Error fetching top categories:', error);
    sendError(res, 'Failed to fetch top categories report', 500);
  }
};

export const getSalesOverTime = async (req: Request, res: Response) => {
  try {
    const range = getRange(req);
    const data = await reportService.getSalesOverTime(range);
    sendSuccess(res, data);
  } catch (error) {
    console.error('Error fetching sales over time:', error);
    sendError(res, 'Failed to fetch sales over time report', 500);
  }
};
