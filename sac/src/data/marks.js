export const subjects = [
  'Operating Systems',
  'DBMS',
  'Computer Networks',
  'Software Engineering',
  'Mathematics III',
];

export const studentMarks = {
  internal1: [
    { subject: 'Operating Systems', marks: 38, total: 50 },
    { subject: 'DBMS', marks: 42, total: 50 },
    { subject: 'Computer Networks', marks: 35, total: 50 },
    { subject: 'Software Engineering', marks: 44, total: 50 },
    { subject: 'Mathematics III', marks: 28, total: 50 },
  ],
  internal2: [
    { subject: 'Operating Systems', marks: 41, total: 50 },
    { subject: 'DBMS', marks: 44, total: 50 },
    { subject: 'Computer Networks', marks: 38, total: 50 },
    { subject: 'Software Engineering', marks: 46, total: 50 },
    { subject: 'Mathematics III', marks: 32, total: 50 },
  ],
  internal3: [
    { subject: 'Operating Systems', marks: 43, total: 50 },
    { subject: 'DBMS', marks: 40, total: 50 },
    { subject: 'Computer Networks', marks: 42, total: 50 },
    { subject: 'Software Engineering', marks: 45, total: 50 },
    { subject: 'Mathematics III', marks: 30, total: 50 },
  ],
};

export const attendance = [
  { subject: 'Operating Systems', attended: 28, total: 32, percentage: 87.5 },
  { subject: 'DBMS', attended: 30, total: 32, percentage: 93.75 },
  { subject: 'Computer Networks', attended: 25, total: 32, percentage: 78.13 },
  { subject: 'Software Engineering', attended: 31, total: 32, percentage: 96.88 },
  { subject: 'Mathematics III', attended: 22, total: 32, percentage: 68.75 },
];

export const riskPredictions = [
  { subject: 'Operating Systems', risk: 'low', message: 'Good performance. Keep it up!' },
  { subject: 'DBMS', risk: 'low', message: 'Strong consistent performance.' },
  { subject: 'Computer Networks', risk: 'medium', message: 'Attendance dropping. Attend more classes.' },
  { subject: 'Software Engineering', risk: 'low', message: 'Excellent. Top performer.' },
  { subject: 'Mathematics III', risk: 'high', message: 'At risk of failing. Attendance below 70% and declining marks.' },
];

export const allStudents = [
  { id: 1, rollNo: 'CS2023001', name: 'Rahul Sharma', section: 'A', cgpa: 8.2, attendance: 85, riskSubjects: 1 },
  { id: 2, rollNo: 'CS2023002', name: 'Ananya Patel', section: 'A', cgpa: 9.1, attendance: 92, riskSubjects: 0 },
  { id: 3, rollNo: 'CS2023003', name: 'Vikram Singh', section: 'A', cgpa: 6.8, attendance: 72, riskSubjects: 3 },
  { id: 4, rollNo: 'CS2023004', name: 'Sneha Reddy', section: 'A', cgpa: 8.7, attendance: 90, riskSubjects: 0 },
  { id: 5, rollNo: 'CS2023005', name: 'Arjun Nair', section: 'A', cgpa: 7.4, attendance: 78, riskSubjects: 2 },
  { id: 6, rollNo: 'CS2023006', name: 'Kavya Iyer', section: 'A', cgpa: 8.9, attendance: 94, riskSubjects: 0 },
  { id: 7, rollNo: 'CS2023007', name: 'Mohammed Farhan', section: 'A', cgpa: 7.1, attendance: 76, riskSubjects: 2 },
  { id: 8, rollNo: 'CS2023008', name: 'Pooja Verma', section: 'A', cgpa: 8.5, attendance: 88, riskSubjects: 1 },
  { id: 9, rollNo: 'CS2023009', name: 'Deepak Joshi', section: 'A', cgpa: 6.3, attendance: 65, riskSubjects: 4 },
  { id: 10, rollNo: 'CS2023010', name: 'Isha Malhotra', section: 'A', cgpa: 9.4, attendance: 96, riskSubjects: 0 },
];

export const studentSubjectMarks = {
  'CS2023001': { os: [38,41,43], dbms: [42,44,40], cn: [35,38,42], se: [44,46,45], math: [28,32,30] },
  'CS2023002': { os: [45,47,46], dbms: [48,46,49], cn: [44,45,47], se: [46,48,47], math: [42,44,45] },
  'CS2023003': { os: [25,28,30], dbms: [30,32,28], cn: [22,25,27], se: [35,33,36], math: [18,20,22] },
  'CS2023004': { os: [42,44,45], dbms: [44,46,43], cn: [40,42,44], se: [45,47,46], math: [38,40,42] },
  'CS2023005': { os: [32,35,34], dbms: [36,38,35], cn: [30,32,33], se: [40,38,41], math: [25,28,26] },
  'CS2023006': { os: [44,46,47], dbms: [46,48,45], cn: [42,44,46], se: [47,48,49], math: [40,42,44] },
  'CS2023007': { os: [30,32,31], dbms: [34,35,33], cn: [28,30,32], se: [38,36,39], math: [22,25,24] },
  'CS2023008': { os: [40,42,44], dbms: [43,45,42], cn: [38,40,41], se: [44,45,43], math: [35,37,36] },
  'CS2023009': { os: [20,22,24], dbms: [25,27,23], cn: [18,20,22], se: [30,28,32], math: [15,18,16] },
  'CS2023010': { os: [48,49,50], dbms: [49,50,48], cn: [46,48,49], se: [49,50,49], math: [45,47,48] },
};
