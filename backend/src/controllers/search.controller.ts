import { Request, Response } from "express";
import searchService from "../services/search.service.js";
import logger from "../utils/logger.js";

export const getSearchResults = async (req: Request, res: Response) => {
  try {
    const users = await searchService.getSearchResults(req.params.query as string);
    res.status(200).json(users);
  } catch (error: any) {
    logger.error(`Error in getSearchResults: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};