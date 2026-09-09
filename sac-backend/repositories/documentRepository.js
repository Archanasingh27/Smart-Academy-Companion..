import Document from '../models/Document.js';

export const documentRepository = {
  find: (filter) => Document.find(filter).sort({ uploadDate: -1 }),
  findById: (id) => Document.findById(id),
  create: (data) => Document.create(data),
  deleteById: (id) => Document.findByIdAndDelete(id),
  updateById: (id, data) => Document.findByIdAndUpdate(id, data, { new: true }),
};
