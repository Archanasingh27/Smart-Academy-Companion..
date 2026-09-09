import { eventRepository } from '../repositories/eventRepository.js';
import { ApiError } from '../utils/ApiError.js';

export const eventService = {
  async list(typeFilter) {
    const filter = typeFilter ? { type: typeFilter } : {};
    return eventRepository.find(filter);
  },

  async getById(id, userId) {
    const event = await eventRepository.findById(id);
    if (!event) throw new ApiError(404, 'Event not found');
    const eventObj = event.toJSON();
    eventObj.registered = event.registeredStudents.some(
      (s) => s.toString() === userId.toString()
    );
    return eventObj;
  },

  async create(data) {
    return eventRepository.create(data);
  },

  async update(id, data) {
    const event = await eventRepository.updateById(id, data);
    if (!event) throw new ApiError(404, 'Event not found');
    return event;
  },

  async delete(id) {
    const event = await eventRepository.deleteById(id);
    if (!event) throw new ApiError(404, 'Event not found');
    return event;
  },

  async register(eventId, userId) {
    const event = await eventRepository.findById(eventId);
    if (!event) throw new ApiError(404, 'Event not found');

    if (event.registrationDeadline && new Date() > event.registrationDeadline) {
      throw new ApiError(400, 'Registration deadline has passed');
    }
    if (event.registeredStudents.length >= event.maxParticipants) {
      throw new ApiError(400, 'Event is full');
    }
    if (event.registeredStudents.some((s) => s.toString() === userId.toString())) {
      throw new ApiError(400, 'Already registered');
    }

    event.registeredStudents.push(userId);
    return event.save();
  },

  async unregister(eventId, userId) {
    const event = await eventRepository.findById(eventId);
    if (!event) throw new ApiError(404, 'Event not found');

    event.registeredStudents = event.registeredStudents.filter(
      (s) => s.toString() !== userId.toString()
    );
    return event.save();
  },
};
