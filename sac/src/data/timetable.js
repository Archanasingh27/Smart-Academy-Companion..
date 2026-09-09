const timetable = {
  student: [
    { day: 'Monday', periods: [
      { time: '9:00 - 9:50', subject: 'Operating Systems', room: 'CS-301', faculty: 'Dr. Priya Mehta' },
      { time: '10:00 - 10:50', subject: 'DBMS', room: 'CS-302', faculty: 'Prof. Anil Kumar' },
      { time: '11:00 - 11:50', subject: 'Computer Networks', room: 'CS-303', faculty: 'Dr. Priya Mehta' },
      { time: '12:00 - 12:50', subject: 'Lunch Break', room: '-', faculty: '-' },
      { time: '1:00 - 1:50', subject: 'Software Engineering', room: 'CS-304', faculty: 'Prof. Neha Singh' },
      { time: '2:00 - 3:50', subject: 'OS Lab', room: 'Lab-1', faculty: 'Dr. Priya Mehta' },
    ]},
    { day: 'Tuesday', periods: [
      { time: '9:00 - 9:50', subject: 'Mathematics III', room: 'CS-201', faculty: 'Dr. Ramesh Gupta' },
      { time: '10:00 - 10:50', subject: 'Computer Networks', room: 'CS-303', faculty: 'Dr. Priya Mehta' },
      { time: '11:00 - 11:50', subject: 'DBMS', room: 'CS-302', faculty: 'Prof. Anil Kumar' },
      { time: '12:00 - 12:50', subject: 'Lunch Break', room: '-', faculty: '-' },
      { time: '1:00 - 1:50', subject: 'Operating Systems', room: 'CS-301', faculty: 'Dr. Priya Mehta' },
      { time: '2:00 - 3:50', subject: 'DBMS Lab', room: 'Lab-2', faculty: 'Prof. Anil Kumar' },
    ]},
    { day: 'Wednesday', periods: [
      { time: '9:00 - 9:50', subject: 'Software Engineering', room: 'CS-304', faculty: 'Prof. Neha Singh' },
      { time: '10:00 - 10:50', subject: 'Operating Systems', room: 'CS-301', faculty: 'Dr. Priya Mehta' },
      { time: '11:00 - 11:50', subject: 'Mathematics III', room: 'CS-201', faculty: 'Dr. Ramesh Gupta' },
      { time: '12:00 - 12:50', subject: 'Lunch Break', room: '-', faculty: '-' },
      { time: '1:00 - 1:50', subject: 'Computer Networks', room: 'CS-303', faculty: 'Dr. Priya Mehta' },
      { time: '2:00 - 3:50', subject: 'CN Lab', room: 'Lab-3', faculty: 'Dr. Priya Mehta' },
    ]},
    { day: 'Thursday', periods: [
      { time: '9:00 - 9:50', subject: 'DBMS', room: 'CS-302', faculty: 'Prof. Anil Kumar' },
      { time: '10:00 - 10:50', subject: 'Software Engineering', room: 'CS-304', faculty: 'Prof. Neha Singh' },
      { time: '11:00 - 11:50', subject: 'Operating Systems', room: 'CS-301', faculty: 'Dr. Priya Mehta' },
      { time: '12:00 - 12:50', subject: 'Lunch Break', room: '-', faculty: '-' },
      { time: '1:00 - 1:50', subject: 'Mathematics III', room: 'CS-201', faculty: 'Dr. Ramesh Gupta' },
      { time: '2:00 - 3:50', subject: 'SE Lab', room: 'Lab-1', faculty: 'Prof. Neha Singh' },
    ]},
    { day: 'Friday', periods: [
      { time: '9:00 - 9:50', subject: 'Computer Networks', room: 'CS-303', faculty: 'Dr. Priya Mehta' },
      { time: '10:00 - 10:50', subject: 'Mathematics III', room: 'CS-201', faculty: 'Dr. Ramesh Gupta' },
      { time: '11:00 - 11:50', subject: 'DBMS', room: 'CS-302', faculty: 'Prof. Anil Kumar' },
      { time: '12:00 - 12:50', subject: 'Lunch Break', room: '-', faculty: '-' },
      { time: '1:00 - 1:50', subject: 'Software Engineering', room: 'CS-304', faculty: 'Prof. Neha Singh' },
      { time: '2:00 - 2:50', subject: 'Library / Sports', room: '-', faculty: '-' },
    ]},
  ],
  faculty: [
    { day: 'Monday', periods: [
      { time: '9:00 - 9:50', subject: 'Operating Systems', section: 'A', room: 'CS-301' },
      { time: '11:00 - 11:50', subject: 'Computer Networks', section: 'A', room: 'CS-303' },
      { time: '2:00 - 3:50', subject: 'OS Lab', section: 'A', room: 'Lab-1' },
    ]},
    { day: 'Tuesday', periods: [
      { time: '10:00 - 10:50', subject: 'Computer Networks', section: 'A', room: 'CS-303' },
      { time: '1:00 - 1:50', subject: 'Operating Systems', section: 'A', room: 'CS-301' },
    ]},
    { day: 'Wednesday', periods: [
      { time: '10:00 - 10:50', subject: 'Operating Systems', section: 'A', room: 'CS-301' },
      { time: '1:00 - 1:50', subject: 'Computer Networks', section: 'A', room: 'CS-303' },
      { time: '2:00 - 3:50', subject: 'CN Lab', section: 'A', room: 'Lab-3' },
    ]},
    { day: 'Thursday', periods: [
      { time: '11:00 - 11:50', subject: 'Operating Systems', section: 'A', room: 'CS-301' },
    ]},
    { day: 'Friday', periods: [
      { time: '9:00 - 9:50', subject: 'Computer Networks', section: 'A', room: 'CS-303' },
    ]},
  ],
};

export default timetable;
