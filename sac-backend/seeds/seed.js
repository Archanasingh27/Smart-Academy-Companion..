import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Department from '../models/Department.js';
import FacultyAccess from '../models/FacultyAccess.js';
import Assignment from '../models/Assignment.js';
import Marks from '../models/Marks.js';
import Attendance from '../models/Attendance.js';
import Event from '../models/Event.js';
import Timetable from '../models/Timetable.js';
import Doubt from '../models/Doubt.js';
import Document from '../models/Document.js';
import Notification from '../models/Notification.js';

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear all collections
    await Promise.all([
      User.deleteMany({}),
      Department.deleteMany({}),
      FacultyAccess.deleteMany({}),
      Assignment.deleteMany({}),
      Marks.deleteMany({}),
      Attendance.deleteMany({}),
      Event.deleteMany({}),
      Timetable.deleteMany({}),
      Doubt.deleteMany({}),
      Document.deleteMany({}),
      Notification.deleteMany({}),
    ]);
    console.log('Cleared all collections');

    // 1. ---- DEPARTMENTS ----
    const deptCS = await Department.create({
      name: 'Computer Science and Engineering',
      code: 'CSE',
      semesters: [1, 2, 3, 4, 5, 6, 7, 8],
      sections: ['A', 'B'],
      subjects: [
        { name: 'Operating Systems', code: 'CS501', semester: 5 },
        { name: 'DBMS', code: 'CS502', semester: 5 },
        { name: 'Computer Networks', code: 'CS503', semester: 5 },
        { name: 'Theory of Computation', code: 'CS504', semester: 5 },
        { name: 'Software Engineering', code: 'CS505', semester: 5 },
      ],
      description: 'Department of Computer Science and Engineering',
    });

    const deptEC = await Department.create({
      name: 'Electronics and Communication Engineering',
      code: 'ECE',
      semesters: [1, 2, 3, 4, 5, 6, 7, 8],
      sections: ['A', 'B'],
      subjects: [
        { name: 'Digital Signal Processing', code: 'EC501', semester: 5 },
        { name: 'Microprocessors & Microcontrollers', code: 'EC502', semester: 5 },
        { name: 'VLSI Design', code: 'EC503', semester: 5 },
        { name: 'Electromagnetic Fields', code: 'EC504', semester: 5 },
      ],
      description: 'Department of Electronics and Communication Engineering',
    });

    console.log('Created departments: CSE, ECE');

    // 2. ---- ADMIN USERS ----
    const adminCS = await User.create({
      name: 'Prof. Ramesh Kulkarni',
      email: 'admin.cs@university.edu',
      password: 'admin123',
      role: 'admin',
      department: deptCS.name,
      phone: '9876543200',
    });

    const adminEC = await User.create({
      name: 'Dr. Sunita Rao',
      email: 'admin.ec@university.edu',
      password: 'admin123',
      role: 'admin',
      department: deptEC.name,
      phone: '9876543201',
    });

    // 3. ---- FACULTY USERS ----
    const faculty1 = await User.create({
      name: 'Dr. Priya Mehta',
      email: 'priya.mehta@university.edu',
      password: 'faculty123',
      role: 'faculty',
      empId: 'FAC2019042',
      department: deptCS.name,
      designation: 'Associate Professor',
      subjects: ['Operating Systems', 'DBMS'],
      phone: '9876543211',
    });

    const faculty2 = await User.create({
      name: 'Prof. Amit Verma',
      email: 'amit.verma@university.edu',
      password: 'faculty123',
      role: 'faculty',
      empId: 'FAC2020088',
      department: deptCS.name,
      designation: 'Assistant Professor',
      subjects: ['Computer Networks', 'Software Engineering'],
      phone: '9876543212',
    });

    const faculty3 = await User.create({
      name: 'Dr. Rajesh Deshmukh',
      email: 'rajesh.deshmukh@university.edu',
      password: 'faculty123',
      role: 'faculty',
      empId: 'FAC2018015',
      department: deptEC.name,
      designation: 'Professor',
      subjects: ['Digital Signal Processing', 'Microprocessors & Microcontrollers'],
      phone: '9876543213',
    });

    console.log('Created admins and faculty');

    // 4. ---- FACULTY ACCESS PERMISSIONS ----
    // Priya Mehta: Approved for OS & DBMS in CS Sec A & B, Pending for ECE Microprocessors
    await FacultyAccess.create({
      faculty: faculty1._id,
      facultyName: faculty1.name,
      facultyEmail: faculty1.email,
      department: deptCS.name,
      semester: 5,
      section: 'A',
      subject: 'Operating Systems',
      status: 'approved',
      reviewedAt: new Date(),
      reviewedBy: adminCS._id,
      remarks: 'Approved for Semester 5 Section A',
    });

    await FacultyAccess.create({
      faculty: faculty1._id,
      facultyName: faculty1.name,
      facultyEmail: faculty1.email,
      department: deptCS.name,
      semester: 5,
      section: 'B',
      subject: 'Operating Systems',
      status: 'approved',
      reviewedAt: new Date(),
      reviewedBy: adminCS._id,
      remarks: 'Approved for Semester 5 Section B',
    });

    await FacultyAccess.create({
      faculty: faculty1._id,
      facultyName: faculty1.name,
      facultyEmail: faculty1.email,
      department: deptCS.name,
      semester: 5,
      section: 'A',
      subject: 'DBMS',
      status: 'approved',
      reviewedAt: new Date(),
      reviewedBy: adminCS._id,
    });

    await FacultyAccess.create({
      faculty: faculty1._id,
      facultyName: faculty1.name,
      facultyEmail: faculty1.email,
      department: deptEC.name,
      semester: 5,
      section: 'A',
      subject: 'Microprocessors & Microcontrollers',
      status: 'pending',
    });

    // Amit Verma: Approved for CN in CS Sec A, Pending in CS Sec B
    await FacultyAccess.create({
      faculty: faculty2._id,
      facultyName: faculty2.name,
      facultyEmail: faculty2.email,
      department: deptCS.name,
      semester: 5,
      section: 'A',
      subject: 'Computer Networks',
      status: 'approved',
      reviewedAt: new Date(),
      reviewedBy: adminCS._id,
    });

    await FacultyAccess.create({
      faculty: faculty2._id,
      facultyName: faculty2.name,
      facultyEmail: faculty2.email,
      department: deptCS.name,
      semester: 5,
      section: 'B',
      subject: 'Computer Networks',
      status: 'pending',
    });

    console.log('Created faculty access requests and approvals');

    // 5. ---- STUDENT USERS ----
    const studentsData = [
      { name: 'Rahul Sharma', email: 'rahul.sharma@university.edu', rollNo: 'CS2023001', department: deptCS.name, semester: 5, section: 'A', phone: '9876543210' },
      { name: 'Ananya Patel', email: 'ananya.patel@university.edu', rollNo: 'CS2023002', department: deptCS.name, semester: 5, section: 'A', phone: '9876543222' },
      { name: 'Vikram Singh', email: 'vikram.singh@university.edu', rollNo: 'CS2023003', department: deptCS.name, semester: 5, section: 'A', phone: '9876543223' },
      { name: 'Sneha Reddy', email: 'sneha.reddy@university.edu', rollNo: 'CS2023004', department: deptCS.name, semester: 5, section: 'A', phone: '9876543224' },
      { name: 'Arjun Nair', email: 'arjun.nair@university.edu', rollNo: 'CS2023005', department: deptCS.name, semester: 5, section: 'B', phone: '9876543225' },
      { name: 'Kavya Iyer', email: 'kavya.iyer@university.edu', rollNo: 'CS2023006', department: deptCS.name, semester: 5, section: 'B', phone: '9876543226' },
      { name: 'Mohammed Farhan', email: 'mohammed.farhan@university.edu', rollNo: 'EC2023001', department: deptEC.name, semester: 5, section: 'A', phone: '9876543227' },
      { name: 'Pooja Verma', email: 'pooja.verma@university.edu', rollNo: 'EC2023002', department: deptEC.name, semester: 5, section: 'A', phone: '9876543228' },
    ];

    const students = [];
    for (const s of studentsData) {
      const student = await User.create({
        ...s,
        password: 'student123',
        role: 'student',
      });
      students.push(student);
    }
    console.log(`Created ${students.length} students`);

    const primaryStudent = students[0]; // Rahul Sharma (CS 5 A)
    const secondStudent = students[1];  // Ananya Patel (CS 5 A)

    // 6. ---- TIMETABLE ----
    const csTimetable = [
      {
        day: 'Monday',
        department: deptCS.name,
        semester: 5,
        section: 'A',
        periods: [
          { time: '09:00 - 10:00', subject: 'Operating Systems', room: 'Room 301', faculty: faculty1._id, facultyName: faculty1.name },
          { time: '10:00 - 11:00', subject: 'DBMS', room: 'Lab 2', faculty: faculty1._id, facultyName: faculty1.name },
          { time: '11:15 - 12:15', subject: 'Computer Networks', room: 'Room 301', faculty: faculty2._id, facultyName: faculty2.name },
          { time: '01:00 - 02:00', subject: 'Theory of Computation', room: 'Room 302', facultyName: 'Prof. Sandeep Joshi' },
        ],
      },
      {
        day: 'Tuesday',
        department: deptCS.name,
        semester: 5,
        section: 'A',
        periods: [
          { time: '09:00 - 10:00', subject: 'DBMS', room: 'Room 301', faculty: faculty1._id, facultyName: faculty1.name },
          { time: '10:00 - 11:00', subject: 'Operating Systems', room: 'Room 301', faculty: faculty1._id, facultyName: faculty1.name },
          { time: '11:15 - 01:15', subject: 'OS Lab', room: 'Lab 1', faculty: faculty1._id, facultyName: faculty1.name },
          { time: '02:00 - 03:00', subject: 'Software Engineering', room: 'Room 301', faculty: faculty2._id, facultyName: faculty2.name },
        ],
      },
      {
        day: 'Wednesday',
        department: deptCS.name,
        semester: 5,
        section: 'A',
        periods: [
          { time: '09:00 - 10:00', subject: 'Computer Networks', room: 'Room 301', faculty: faculty2._id, facultyName: faculty2.name },
          { time: '10:00 - 11:00', subject: 'Theory of Computation', room: 'Room 301', facultyName: 'Prof. Sandeep Joshi' },
          { time: '11:15 - 12:15', subject: 'Operating Systems', room: 'Room 301', faculty: faculty1._id, facultyName: faculty1.name },
          { time: '01:00 - 03:00', subject: 'DBMS Lab', room: 'Lab 2', faculty: faculty1._id, facultyName: faculty1.name },
        ],
      },
      {
        day: 'Thursday',
        department: deptCS.name,
        semester: 5,
        section: 'A',
        periods: [
          { time: '09:00 - 10:00', subject: 'Software Engineering', room: 'Room 301', faculty: faculty2._id, facultyName: faculty2.name },
          { time: '10:00 - 11:00', subject: 'Computer Networks', room: 'Room 301', faculty: faculty2._id, facultyName: faculty2.name },
          { time: '11:15 - 12:15', subject: 'DBMS', room: 'Room 301', faculty: faculty1._id, facultyName: faculty1.name },
          { time: '01:00 - 02:00', subject: 'Library / Project Hour', room: 'Library', facultyName: 'Faculty In-Charge' },
        ],
      },
      {
        day: 'Friday',
        department: deptCS.name,
        semester: 5,
        section: 'A',
        periods: [
          { time: '09:00 - 10:00', subject: 'Theory of Computation', room: 'Room 301', facultyName: 'Prof. Sandeep Joshi' },
          { time: '10:00 - 11:00', subject: 'Operating Systems', room: 'Room 301', faculty: faculty1._id, facultyName: faculty1.name },
          { time: '11:15 - 01:15', subject: 'Networks Lab', room: 'Lab 3', faculty: faculty2._id, facultyName: faculty2.name },
          { time: '02:00 - 03:00', subject: 'Seminar / Mentorship', room: 'Room 301', faculty: faculty1._id, facultyName: faculty1.name },
        ],
      },
    ];

    for (const tt of csTimetable) {
      await Timetable.create(tt);
    }
    console.log('Created weekly timetable');

    // 7. ---- ASSIGNMENTS & STUDY NOTES ----
    await Assignment.create({
      title: 'CPU Scheduling Algorithms Implementation',
      subject: 'Operating Systems',
      department: deptCS.name,
      semester: 5,
      section: 'A',
      faculty: faculty1._id,
      facultyName: faculty1.name,
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      description: 'Implement FCFS, SJF, and Round Robin scheduling in C/C++ or Python. Compare their waiting and turnaround times.',
      type: 'assignment',
      submissions: [
        {
          student: primaryStudent._id,
          studentName: primaryStudent.name,
          rollNo: primaryStudent.rollNo,
          status: 'submitted',
          submittedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          fileUrl: '',
          textSubmission: 'Attached full Python code comparing FCFS, SJF, and Round Robin with gantt chart visualization.',
        },
        {
          student: secondStudent._id,
          studentName: secondStudent.name,
          rollNo: secondStudent.rollNo,
          status: 'graded',
          grade: 'A+ (48/50)',
          feedback: 'Excellent explanation and code modularity.',
          submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          textSubmission: 'Completed implementation in C++.',
        },
      ],
    });

    await Assignment.create({
      title: 'Unit 3: Memory Management & Virtual Memory Notes',
      subject: 'Operating Systems',
      department: deptCS.name,
      semester: 5,
      section: 'A',
      faculty: faculty1._id,
      facultyName: faculty1.name,
      description: 'Comprehensive lecture slides covering Paging, Segmentation, TLB, Page Replacement Algorithms (FIFO, LRU, Optimal).',
      type: 'notes',
      fileSize: '4.2 MB',
      fileUrl: '',
    });

    await Assignment.create({
      title: 'Subnetting and Routing Protocols Simulation',
      subject: 'Computer Networks',
      department: deptCS.name,
      semester: 5,
      section: 'A',
      faculty: faculty2._id,
      facultyName: faculty2.name,
      dueDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
      description: 'Configure Cisco Packet Tracer network topology for 4 subnets with RIP/OSPF dynamic routing.',
      type: 'assignment',
      submissions: [],
    });

    console.log('Created assignments and notes');

    // 8. ---- ATTENDANCE ----
    const subjectsList = ['Operating Systems', 'DBMS', 'Computer Networks', 'Theory of Computation', 'Software Engineering'];
    for (let dayOffset = 14; dayOffset >= 0; dayOffset--) {
      const date = new Date();
      date.setDate(date.getDate() - dayOffset);
      if (date.getDay() === 0) continue; // skip Sunday

      for (const subject of subjectsList) {
        // Rahul: OS 90%, DBMS 85%, CN 70% (attendance risk test), TOC 92%
        const isAbsentCN = subject === 'Computer Networks' && (dayOffset % 2 === 0);
        await Attendance.create({
          student: primaryStudent._id,
          studentName: primaryStudent.name,
          rollNo: primaryStudent.rollNo,
          department: deptCS.name,
          semester: 5,
          section: 'A',
          subject,
          date,
          status: isAbsentCN ? 'absent' : 'present',
          markedBy: faculty1._id,
        });

        // Ananya: 95% overall
        await Attendance.create({
          student: secondStudent._id,
          studentName: secondStudent.name,
          rollNo: secondStudent.rollNo,
          department: deptCS.name,
          semester: 5,
          section: 'A',
          subject,
          date,
          status: 'present',
          markedBy: faculty1._id,
        });
      }
    }
    console.log('Created attendance records');

    // 9. ---- MARKS ----
    await Marks.create({
      student: primaryStudent._id,
      studentName: primaryStudent.name,
      rollNo: primaryStudent.rollNo,
      department: deptCS.name,
      semester: 5,
      section: 'A',
      subject: 'Operating Systems',
      internal1: 44,
      internal2: 46,
      internal3: 42,
      assignmentMarks: 19,
      labMarks: 28,
    });

    await Marks.create({
      student: primaryStudent._id,
      studentName: primaryStudent.name,
      rollNo: primaryStudent.rollNo,
      department: deptCS.name,
      semester: 5,
      section: 'A',
      subject: 'DBMS',
      internal1: 40,
      internal2: 43,
      internal3: 45,
      assignmentMarks: 18,
      labMarks: 27,
    });

    await Marks.create({
      student: primaryStudent._id,
      studentName: primaryStudent.name,
      rollNo: primaryStudent.rollNo,
      department: deptCS.name,
      semester: 5,
      section: 'A',
      subject: 'Computer Networks',
      internal1: 36,
      internal2: 38,
      internal3: 40,
      assignmentMarks: 16,
      labMarks: 24,
    });

    console.log('Created student marks');

    // 10. ---- DOUBTS ----
    await Doubt.create({
      student: primaryStudent._id,
      studentName: primaryStudent.name,
      rollNo: primaryStudent.rollNo,
      department: deptCS.name,
      semester: 5,
      section: 'A',
      subject: 'Operating Systems',
      question: 'In Bankers algorithm for deadlock avoidance, what is the difference between safe state and unsafe state, and does unsafe state always imply deadlock?',
      status: 'answered',
      reply: 'An unsafe state is NOT necessarily a deadlock, but it means the system cannot guarantee that all processes can finish without deadlock occurring. A safe state guarantees there exists at least one safe execution sequence.',
      faculty: faculty1._id,
      facultyName: faculty1.name,
      repliedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    });

    await Doubt.create({
      student: secondStudent._id,
      studentName: secondStudent.name,
      rollNo: secondStudent.rollNo,
      department: deptCS.name,
      semester: 5,
      section: 'A',
      subject: 'DBMS',
      question: 'How do 2-Phase Locking (2PL) protocols prevent cascading rollbacks in strict 2PL vs rigorous 2PL?',
      status: 'pending',
    });

    console.log('Created doubts');

    // 11. ---- DOCUMENTS / CERTIFICATIONS ----
    await Document.create({
      student: primaryStudent._id,
      studentName: primaryStudent.name,
      rollNo: primaryStudent.rollNo,
      department: deptCS.name,
      semester: 5,
      section: 'A',
      name: 'AWS Certified Cloud Practitioner Certificate',
      type: 'Course Certificate',
      size: '1.2 MB',
      fileUrl: '/uploads/documents/sample_cert.pdf',
      status: 'verified',
      verifiedBy: adminCS._id,
      verifiedByName: adminCS.name,
      verifiedAt: new Date(),
      feedback: 'Verified against AWS credential verification portal.',
    });

    await Document.create({
      student: primaryStudent._id,
      studentName: primaryStudent.name,
      rollNo: primaryStudent.rollNo,
      department: deptCS.name,
      semester: 5,
      section: 'A',
      name: 'National Smart India Hackathon 2025 Finalist Certificate',
      type: 'Extra-curricular',
      size: '2.4 MB',
      fileUrl: '/uploads/documents/sample_hackathon.pdf',
      status: 'pending',
    });

    console.log('Created student certificates');

    // 12. ---- EVENTS & ANNOUNCEMENTS ----
    await Event.create({
      title: 'TechNexus Annual University Hackathon 2026',
      date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      time: '09:00 AM - 06:00 PM',
      venue: 'Main Auditorium & Innovation Lab',
      type: 'hackathon',
      department: 'All',
      description: '36-hour hackathon on AI, Web3, IoT, and Sustainable Tech. Cash prizes up to INR 1,50,000 with industry mentorship!',
      organizer: 'Computer Science Department & Tech Club',
      maxParticipants: 200,
      registeredStudents: [primaryStudent._id, secondStudent._id],
    });

    await Event.create({
      title: 'Industry Guest Lecture: Microservices & Cloud Architectures',
      date: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
      time: '02:00 PM - 04:00 PM',
      venue: 'Seminar Hall 2',
      type: 'guest_lecture',
      department: deptCS.name,
      description: 'Keynote by Senior Principal Architect at Google Cloud on Scalable Distributed Systems.',
      organizer: 'Dr. Priya Mehta',
      maxParticipants: 120,
      registeredStudents: [primaryStudent._id],
    });

    // 13. ---- NOTIFICATIONS ----
    await Notification.create({
      user: primaryStudent._id,
      type: 'success',
      title: 'AWS Certificate Verified',
      message: 'Your AWS Certified Cloud Practitioner certificate has been approved by CS Department Admin.',
    });

    await Notification.create({
      user: primaryStudent._id,
      type: 'assignment',
      title: 'New Assignment Posted',
      message: 'Dr. Priya Mehta posted CPU Scheduling Algorithms Implementation (Due in 5 days).',
    });

    await Notification.create({
      user: faculty1._id,
      type: 'success',
      title: 'Faculty Access Approved',
      message: 'Your access request for Computer Science and Engineering (Sem 5 Sec A - Operating Systems) has been approved.',
    });

    await Notification.create({
      user: adminCS._id,
      type: 'warning',
      title: 'Pending Faculty Access Request',
      message: 'Prof. Amit Verma requested access to Computer Science and Engineering Sem 5 Sec B - Computer Networks.',
    });

    console.log('Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error during seeding:', error);
    process.exit(1);
  }
};

seed();
