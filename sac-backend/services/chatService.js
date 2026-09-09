import User from '../models/User.js';
import Timetable from '../models/Timetable.js';
import Assignment from '../models/Assignment.js';
import Event from '../models/Event.js';
import { attendanceService } from './attendanceService.js';
import { marksService } from './marksService.js';

export const chatService = {
  async getResponse(message, userId) {
    const lowerMsg = message.toLowerCase().trim();
    const user = await User.findById(userId);

    // 1. Greet / Help
    if (['hi', 'hello', 'hey', 'start'].some((g) => lowerMsg === g || lowerMsg.startsWith(`${g} `))) {
      const name = user ? user.name.split(' ')[0] : 'there';
      return `Hello ${name}! 👋 I am your Smart Academic Companion (SAC AI). I can assist you with your personalized academic planning, live timetable, attendance risks, marks analysis, upcoming assignments, and study recommendations. How can I help you today?`;
    }

    if (lowerMsg.includes('help') || lowerMsg.includes('what can you do')) {
      return `Here are some things you can ask me:
• 📅 "What is my schedule for today?" or "Next class"
• 📊 "Check my attendance" or "Am I at attendance risk?"
• 🎯 "What are my latest internal marks and CGPA?"
• 📝 "Show my pending assignments"
• 🎉 "Upcoming events and workshops"
• 💡 "Give me a study plan for exams"`;
    }

    // 2. Attendance & Risk Analysis
    if (lowerMsg.includes('attendance') || lowerMsg.includes('risk') || lowerMsg.includes('shortage')) {
      if (!user || user.role !== 'student') {
        return 'Attendance tracking is actively logged per student. You can check the Attendance and Marks modules for department and section overview.';
      }

      const summary = await attendanceService.getStudentSummary(user._id);
      if (summary.records && summary.records.length > 0) {
        const lines = summary.records.map(
          (s) => `• ${s.subject}: ${s.attended}/${s.total} classes attended (${s.percentage}%)`
        );
        let riskText = summary.isAtRisk
          ? `⚠️ **Attendance Warning:** Your overall attendance is ${summary.overallPercentage}%, which is below the required 75% threshold. You need to attend the next **${summary.classesNeededFor75}** consecutive classes to restore safe standing.`
          : `✅ **Great job!** Your overall attendance is **${summary.overallPercentage}%** (Safe standing above 75%).`;

        return `📊 **Your Attendance Summary:**\n${lines.join('\n')}\n\n${riskText}`;
      }
      return 'No attendance records have been registered yet for your section. Check back after your lectures are marked.';
    }

    // 3. Marks & CGPA
    if (lowerMsg.includes('mark') || lowerMsg.includes('score') || lowerMsg.includes('cgpa') || lowerMsg.includes('gpa') || lowerMsg.includes('grade')) {
      if (!user || user.role !== 'student') {
        return 'Marks and internal scores can be managed in the Marks Entry module.';
      }

      const marksData = await marksService.getStudentMarks(user._id);
      if (marksData.marks && marksData.marks.length > 0) {
        const lines = marksData.marks.map(
          (m) => `• **${m.subject}**: Int 1: ${m.internal1 || 0}/50 | Int 2: ${m.internal2 || 0}/50 | Int 3: ${m.internal3 || 0}/50 (Total: ${m.total}/150, Grade: ${m.grade})`
        );
        return `🎯 **Your Academic Marks & Progress:**\n${lines.join('\n')}\n\n📈 **Overall Internal Score:** ${marksData.overallPercentage}%\n⭐ **Estimated CGPA:** ${marksData.estimatedCgpa} / 10.0\n📌 **Standing:** ${marksData.academicStanding}`;
      }
      return 'Internal marks have not been published yet for your registered subjects.';
    }

    // 4. Timetable & Schedule
    if (lowerMsg.includes('timetable') || lowerMsg.includes('schedule') || lowerMsg.includes('class') || lowerMsg.includes('lecture')) {
      if (user && user.role === 'student') {
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const todayDay = dayNames[new Date().getDay()];
        const lookupDay = todayDay === 'Sunday' ? 'Monday' : todayDay;

        const dayTimetable = await Timetable.findOne({
          department: user.department,
          semester: user.semester,
          section: user.section,
          day: lookupDay,
        });

        if (dayTimetable && dayTimetable.periods && dayTimetable.periods.length > 0) {
          const periodsText = dayTimetable.periods
            .map((p) => `• **${p.time}**: ${p.subject} (Room: ${p.room || 'TBD'}, Faculty: ${p.facultyName || 'Department Faculty'})`)
            .join('\n');
          return `📅 **Schedule for ${lookupDay} (Sec ${user.section}):**\n${periodsText}\n\nYou can also visit the full Timetable page for the entire weekly schedule.`;
        }
        return `📅 For ${user.department} Semester ${user.semester} Section ${user.section}, please check the Timetable tab for the complete weekly period grid.`;
      }
      return 'You can view and manage class periods from the Timetable section.';
    }

    // 5. Assignments & Notes
    if (lowerMsg.includes('assignment') || lowerMsg.includes('homework') || lowerMsg.includes('notes') || lowerMsg.includes('submission')) {
      if (user && user.role === 'student') {
        const pending = await Assignment.find({
          department: user.department,
          semester: user.semester,
          section: user.section,
          type: 'assignment',
        }).limit(5);

        if (pending.length > 0) {
          const lines = pending.map((a) => {
            const isSub = a.submissions.some((s) => s.student.toString() === user._id.toString());
            const status = isSub ? '✅ Submitted' : '⏳ Pending';
            const due = a.dueDate ? `(Due: ${new Date(a.dueDate).toLocaleDateString()})` : '';
            return `• **${a.title}** - ${a.subject} ${due} [${status}]`;
          });
          return `📝 **Active Section Assignments:**\n${lines.join('\n')}\n\nVisit **Notes & Assignments** to download resources or submit your work!`;
        }
        return 'No pending assignments found for your section right now.';
      }
      return 'You can post and review assignments in the Notes & Assignments section.';
    }

    // 6. Events & Hackathons
    if (lowerMsg.includes('event') || lowerMsg.includes('hackathon') || lowerMsg.includes('workshop') || lowerMsg.includes('cultural') || lowerMsg.includes('placement')) {
      const events = await Event.find({ date: { $gte: new Date() } }).sort({ date: 1 }).limit(4);
      if (events.length > 0) {
        const lines = events.map(
          (e) => `• 🏆 **${e.title}** (${e.type.toUpperCase()}) on ${new Date(e.date).toLocaleDateString()} at ${e.time} (${e.venue})`
        );
        return `🎉 **Upcoming Campus Events:**\n${lines.join('\n')}\n\nVisit the **Events Calendar** to view details and register!`;
      }
      return 'There are no active upcoming events scheduled this week. Check the Events tab regularly!';
    }

    // 7. Study Advice & Revision
    if (lowerMsg.includes('study') || lowerMsg.includes('revise') || lowerMsg.includes('plan') || lowerMsg.includes('exam') || lowerMsg.includes('prepare')) {
      return `💡 **Smart Academic Revision Strategy:**
1. **Focus on High-Priority Topics**: Dedicate 45-minute Pomodoro sessions to subjects where recent internal marks were lower.
2. **Review Lecture Notes**: Check the Notes & Assignments tab for PDFs uploaded by your faculty.
3. **Resolve Doubts Early**: Post unresolved conceptual doubts in the **Doubts** section before exam week.
4. **Maintain 75%+ Attendance**: Consistent lecture presence ensures continuous internal marks and laboratory readiness.`;
    }

    // 8. Default fallback
    return `I understand you are asking about "${message}". You can ask me for your timetable schedule, internal marks breakdown, attendance risk calculation, pending assignments, or campus events!`;
  },
};
