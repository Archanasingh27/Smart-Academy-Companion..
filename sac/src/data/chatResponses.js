const chatResponses = [
  {
    keywords: ['next class', 'upcoming class', 'what class'],
    response: 'Your next class is **Operating Systems** at 11:00 AM in room CS-301 with Dr. Priya Mehta.',
  },
  {
    keywords: ['timetable', 'schedule', 'today class'],
    response: 'Today you have:\n- 9:00 AM - Operating Systems (CS-301)\n- 10:00 AM - DBMS (CS-302)\n- 11:00 AM - Computer Networks (CS-303)\n- 1:00 PM - Software Engineering (CS-304)\n- 2:00 PM - OS Lab (Lab-1)',
  },
  {
    keywords: ['attendance', 'my attendance'],
    response: 'Here\'s your attendance summary:\n- Operating Systems: **87.5%** ✅\n- DBMS: **93.75%** ✅\n- Computer Networks: **78.13%** ⚠️\n- Software Engineering: **96.88%** ✅\n- Mathematics III: **68.75%** ❌\n\n⚠️ Mathematics III is below 75%. Please attend more classes!',
  },
  {
    keywords: ['marks', 'my marks', 'internal', 'score'],
    response: 'Your latest internal test scores (out of 50):\n- Operating Systems: **43** (86%)\n- DBMS: **40** (80%)\n- Computer Networks: **42** (84%)\n- Software Engineering: **45** (90%)\n- Mathematics III: **30** (60%)\n\n📊 Overall trend: Improving in CN, declining in Math III.',
  },
  {
    keywords: ['assignment', 'pending assignment', 'homework', 'due'],
    response: 'You have **3 pending assignments**:\n1. OS Process Scheduling - Due Feb 25\n2. TCP/IP Socket Programming - Due Feb 28\n3. SQL Query Practice Set - Due Feb 26\n\nWould you like tips on any of these?',
  },
  {
    keywords: ['revise', 'revision', 'study', 'prepare', 'exam'],
    response: 'Based on your performance, I recommend revising:\n1. **Mathematics III** - Focus on Laplace Transforms and Fourier Series (weakest subject)\n2. **Computer Networks** - Review OSI Model layers 3-4\n3. **DBMS** - Practice normalization problems\n\n📚 I\'ve found some helpful resources on the Micro-Learning section!',
  },
  {
    keywords: ['risk', 'fail', 'danger', 'backlog'],
    response: '⚠️ **Risk Assessment:**\n- Mathematics III: **HIGH RISK** - Attendance 68.75% (below 75%) and declining marks\n- Computer Networks: **MEDIUM RISK** - Attendance dropping, but marks improving\n\n💡 Suggestion: Attend all remaining Math III classes and seek extra help from faculty.',
  },
  {
    keywords: ['event', 'upcoming event', 'fest'],
    response: 'Upcoming events:\n1. 🎤 Guest Lecture: AI in Healthcare - Feb 28\n2. ☁️ AWS Cloud Workshop - Mar 5\n3. 💼 Mock Interviews - Mar 8\n4. 📝 Research Paper Workshop - Mar 12\n5. 💻 TechFest Hackathon - Mar 15\n6. 🎭 Cultural Fest Rhythm - Mar 20\n\nWould you like to register for any?',
  },
  {
    keywords: ['cgpa', 'gpa', 'grade'],
    response: 'Your current CGPA is **8.2** (out of 10).\n\nSemester-wise:\n- Sem 1: 8.0\n- Sem 2: 8.1\n- Sem 3: 8.4\n- Sem 4: 8.2\n\nTo improve: Focus on Mathematics III which is pulling your average down.',
  },
  {
    keywords: ['hello', 'hi', 'hey', 'good morning'],
    response: 'Hello Rahul! 👋 I\'m your Smart Academic Companion. How can I help you today?\n\nYou can ask me about:\n- Your next class or timetable\n- Attendance & marks\n- Pending assignments\n- Study recommendations\n- Upcoming events',
  },
  {
    keywords: ['thank', 'thanks', 'bye'],
    response: 'You\'re welcome! Good luck with your studies! 📚 Feel free to ask me anything anytime.',
  },
  {
    keywords: ['faculty', 'teacher', 'professor', 'contact'],
    response: 'Your faculty contacts:\n- **Dr. Priya Mehta** (OS, CN) - priya.mehta@university.edu\n- **Prof. Anil Kumar** (DBMS) - anil.kumar@university.edu\n- **Prof. Neha Singh** (SE) - neha.singh@university.edu\n- **Dr. Ramesh Gupta** (Math) - ramesh.gupta@university.edu',
  },
  {
    keywords: ['library', 'book'],
    response: 'Library hours: 8:00 AM - 8:00 PM (Mon-Sat)\n\nRecommended books for your semester:\n- OS: Galvin\'s "Operating System Concepts"\n- DBMS: Navathe\'s "Fundamentals of Database Systems"\n- CN: Kurose\'s "Computer Networking: A Top-Down Approach"',
  },
  {
    keywords: ['placement', 'job', 'intern', 'company'],
    response: 'Placement season updates:\n- Mock interviews scheduled for Mar 8\n- Companies visiting this semester: TCS, Infosys, Wipro, Amazon, Google\n- Minimum CGPA required: 7.0\n\nYour CGPA (8.2) qualifies you for all companies! 🎉',
  },
  {
    keywords: ['help', 'what can you do', 'features'],
    response: 'I can help you with:\n📅 **Timetable** - Check your class schedule\n📊 **Marks & Attendance** - View your academic progress\n📝 **Assignments** - Track pending work\n🧠 **Study Tips** - Get personalized revision suggestions\n🗓️ **Events** - Upcoming department events\n⚠️ **Risk Alerts** - Subject risk predictions\n👨‍🏫 **Faculty Info** - Contact details',
  },
];

export const getAiResponse = (message) => {
  const lowerMessage = message.toLowerCase();
  const match = chatResponses.find((r) =>
    r.keywords.some((keyword) => lowerMessage.includes(keyword))
  );
  return match
    ? match.response
    : "I'm not sure I understand. Try asking about your timetable, marks, attendance, assignments, or upcoming events!";
};

export default chatResponses;
