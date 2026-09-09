import { eventService } from '../services/eventService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const eventController = {
  list: asyncHandler(async (req, res) => {
    const events = await eventService.list(req.query.type);
    res.json({ success: true, data: events });
  }),

  getById: asyncHandler(async (req, res) => {
    const event = await eventService.getById(req.params.id, req.user._id);
    res.json({ success: true, data: event });
  }),

  create: asyncHandler(async (req, res) => {
    const event = await eventService.create(req.body);
    res.status(201).json({ success: true, data: event });
  }),

  update: asyncHandler(async (req, res) => {
    const event = await eventService.update(req.params.id, req.body);
    res.json({ success: true, data: event });
  }),

  delete: asyncHandler(async (req, res) => {
    await eventService.delete(req.params.id);
    res.json({ success: true, message: 'Event deleted' });
  }),

  register: asyncHandler(async (req, res) => {
    const event = await eventService.register(req.params.id, req.user._id);
    res.json({ success: true, data: event });
  }),

  unregister: asyncHandler(async (req, res) => {
    const event = await eventService.unregister(req.params.id, req.user._id);
    res.json({ success: true, data: event });
  }),
};
