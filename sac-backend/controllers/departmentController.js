import Department from '../models/Department.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const departmentController = {
  getAllDepartments: asyncHandler(async (req, res) => {
    const departments = await Department.find().sort({ name: 1 });
    res.json({ success: true, count: departments.length, data: { departments } });
  }),

  getDepartment: asyncHandler(async (req, res) => {
    const { id } = req.params;
    let department;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      department = await Department.findById(id);
    } else {
      department = await Department.findOne({
        $or: [{ name: id }, { code: id.toUpperCase() }],
      });
    }

    if (!department) throw new ApiError(404, 'Department not found');
    res.json({ success: true, data: { department } });
  }),

  createDepartment: asyncHandler(async (req, res) => {
    const { name, code, semesters, sections, subjects, description } = req.body;
    const existing = await Department.findOne({ $or: [{ name }, { code }] });
    if (existing) throw new ApiError(400, 'Department name or code already exists');

    const department = await Department.create({
      name,
      code,
      semesters: semesters || [1, 2, 3, 4, 5, 6, 7, 8],
      sections: sections || ['A', 'B'],
      subjects: subjects || [],
      description: description || '',
    });

    res.status(201).json({ success: true, data: { department } });
  }),

  updateDepartment: asyncHandler(async (req, res) => {
    const { id } = req.params;
    const department = await Department.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!department) throw new ApiError(404, 'Department not found');
    res.json({ success: true, data: { department } });
  }),

  addSubject: asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, code, semester } = req.body;
    if (!name || !code || !semester) throw new ApiError(400, 'Name, code, and semester are required');

    const department = await Department.findById(id);
    if (!department) throw new ApiError(404, 'Department not found');

    const exists = department.subjects.some((s) => s.code.toLowerCase() === code.toLowerCase());
    if (exists) throw new ApiError(400, 'Subject with this code already exists in department');

    department.subjects.push({ name, code, semester: Number(semester) });
    await department.save();

    res.json({ success: true, data: { department } });
  }),

  addSection: asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { section } = req.body;
    if (!section) throw new ApiError(400, 'Section name is required');

    const department = await Department.findById(id);
    if (!department) throw new ApiError(404, 'Department not found');

    if (!department.sections.includes(section)) {
      department.sections.push(section);
      await department.save();
    }

    res.json({ success: true, data: { department } });
  }),
};
