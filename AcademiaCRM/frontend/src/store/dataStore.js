import { create } from 'zustand';

/* ================================================================
   MOCK DATA — realistic demo data for all modules
   ================================================================ */

const LEAD_STATUSES = ['New Lead','Contacted','Meeting Scheduled','Proposal Sent','Negotiation','Closed Won','Closed Lost'];
const INSTITUTION_TYPES = ['Engineering College','University','Polytechnic','Management Institute','Medical College','Training Institute','Other'];
const PROGRAM_INTERESTS = ['AI & Machine Learning Training','Data Science','Java Development','Placement Preparation','Full Stack Development','Cloud Computing','Cyber Security','Hackathons','Faculty Development Programs','Internships','Industry Workshops','Custom Programs'];
const LEAD_SOURCES = ['LinkedIn','Website Inquiry','Referral','Cold Calling','Email Campaign','Event','Conference','Social Media'];
const EXECUTIVES = ['Rahul Sharma','Priya Patel','Arjun Singh','Meera Nair','Karthik Rajan'];

const mockLeads = [
  { id: 1, institutionName: 'IIT Bombay', location: 'Mumbai, Maharashtra, India', institutionType: 'University', studentStrength: 12000, website: 'https://iitb.ac.in', contactPerson: 'Dr. Suresh Kumar', designation: 'Dean of Academics', email: 'suresh.kumar@iitb.ac.in', phoneNumber: '+91-9876543210', programInterest: 'AI & Machine Learning Training', leadSource: 'LinkedIn', leadStatus: 'Negotiation', assignedExecutive: 'Rahul Sharma', notes: 'Very interested in AI curriculum for B.Tech final year students. Decision expected this month.', priorityScore: 92, createdDate: '2024-01-15T09:30:00', updatedDate: '2024-03-20T14:15:00' },
  { id: 2, institutionName: 'VIT Vellore', location: 'Vellore, Tamil Nadu, India', institutionType: 'University', studentStrength: 50000, website: 'https://vit.ac.in', contactPerson: 'Prof. Ananya Krishnan', designation: 'HOD - Computer Science', email: 'ananya.k@vit.ac.in', phoneNumber: '+91-9845612378', programInterest: 'Full Stack Development', leadSource: 'Referral', leadStatus: 'Proposal Sent', assignedExecutive: 'Priya Patel', notes: 'Largest private university in India. Wants full stack bootcamp for 500+ students.', priorityScore: 88, createdDate: '2024-02-01T10:00:00', updatedDate: '2024-03-18T11:30:00' },
  { id: 3, institutionName: 'Delhi Technological University', location: 'New Delhi, Delhi, India', institutionType: 'University', studentStrength: 8500, website: 'https://dtu.ac.in', contactPerson: 'Dr. Rajesh Gupta', designation: 'Training & Placement Officer', email: 'rajesh.gupta@dtu.ac.in', phoneNumber: '+91-9711234567', programInterest: 'Placement Preparation', leadSource: 'Conference', leadStatus: 'Meeting Scheduled', assignedExecutive: 'Arjun Singh', notes: 'Met at TechEdu Conference 2024. Looking for placement training for 2000+ final year students.', priorityScore: 79, createdDate: '2024-02-10T08:45:00', updatedDate: '2024-03-15T09:00:00' },
  { id: 4, institutionName: 'SRM Institute of Science and Technology', location: 'Chennai, Tamil Nadu, India', institutionType: 'University', studentStrength: 45000, website: 'https://srmist.edu.in', contactPerson: 'Dr. Kavitha Menon', designation: 'Director - Industry Relations', email: 'kavitha.m@srmist.edu.in', phoneNumber: '+91-9944556677', programInterest: 'Cloud Computing', leadSource: 'Website Inquiry', leadStatus: 'Contacted', assignedExecutive: 'Meera Nair', notes: 'Sent initial inquiry via website. Follow-up call done, interested in AWS certification program.', priorityScore: 71, createdDate: '2024-02-20T11:15:00', updatedDate: '2024-03-12T16:30:00' },
  { id: 5, institutionName: 'Pune Institute of Computer Technology', location: 'Pune, Maharashtra, India', institutionType: 'Engineering College', studentStrength: 3200, website: 'https://pict.edu', contactPerson: 'Prof. Vikram Joshi', designation: 'Principal', email: 'principal@pict.edu', phoneNumber: '+91-9890123456', programInterest: 'Data Science', leadSource: 'Cold Calling', leadStatus: 'Closed Won', assignedExecutive: 'Rahul Sharma', notes: 'Successfully closed! 3-month Data Science program for 200 students. Contract signed.', priorityScore: 95, createdDate: '2024-01-05T09:00:00', updatedDate: '2024-03-01T10:00:00' },
  { id: 6, institutionName: 'Amity University Noida', location: 'Noida, Uttar Pradesh, India', institutionType: 'University', studentStrength: 30000, website: 'https://amity.edu', contactPerson: 'Dr. Sunita Verma', designation: 'Vice Chancellor', email: 'sunita.v@amity.edu', phoneNumber: '+91-9876001234', programInterest: 'Cyber Security', leadSource: 'LinkedIn', leadStatus: 'New Lead', assignedExecutive: 'Karthik Rajan', notes: 'Found on LinkedIn. Large campus, high budget potential.', priorityScore: 65, createdDate: '2024-03-10T10:30:00', updatedDate: '2024-03-10T10:30:00' },
  { id: 7, institutionName: 'Manipal Institute of Technology', location: 'Manipal, Karnataka, India', institutionType: 'Engineering College', studentStrength: 9000, website: 'https://manipal.edu', contactPerson: 'Dr. Arun Shetty', designation: 'Dean - Engineering', email: 'arun.shetty@manipal.edu', phoneNumber: '+91-9901234567', programInterest: 'Hackathons', leadSource: 'Event', leadStatus: 'Contacted', assignedExecutive: 'Priya Patel', notes: 'Met at Hack the Future event. Wants annual hackathon partnership.', priorityScore: 74, createdDate: '2024-02-28T14:00:00', updatedDate: '2024-03-14T11:00:00' },
  { id: 8, institutionName: 'BITS Pilani', location: 'Pilani, Rajasthan, India', institutionType: 'University', studentStrength: 7500, website: 'https://bits-pilani.ac.in', contactPerson: 'Prof. Deepak Sharma', designation: 'Head - WILP', email: 'deepak.s@bits-pilani.ac.in', phoneNumber: '+91-9912345678', programInterest: 'Faculty Development Programs', leadSource: 'Referral', leadStatus: 'Proposal Sent', assignedExecutive: 'Arjun Singh', notes: 'Referred by PICT. Interested in FDP for faculty upskilling in AI/ML.', priorityScore: 83, createdDate: '2024-03-01T09:30:00', updatedDate: '2024-03-19T13:00:00' },
  { id: 9, institutionName: 'K.J. Somaiya College of Engineering', location: 'Mumbai, Maharashtra, India', institutionType: 'Engineering College', studentStrength: 4500, website: 'https://kjsce.somaiya.edu', contactPerson: 'Dr. Priya Nambiar', designation: 'Principal', email: 'priya.n@somaiya.edu', phoneNumber: '+91-9823456789', programInterest: 'Internships', leadSource: 'Email Campaign', leadStatus: 'Negotiation', assignedExecutive: 'Meera Nair', notes: 'Email campaign lead. Wants structured 6-month internship program for final year students.', priorityScore: 77, createdDate: '2024-02-05T08:00:00', updatedDate: '2024-03-17T15:00:00' },
  { id: 10, institutionName: 'Thiagarajar College of Engineering', location: 'Madurai, Tamil Nadu, India', institutionType: 'Engineering College', studentStrength: 5000, website: 'https://tce.edu', contactPerson: 'Mr. Senthil Kumar', designation: 'TPO', email: 'senthil.k@tce.edu', phoneNumber: '+91-9944001122', programInterest: 'Java Development', leadSource: 'Social Media', leadStatus: 'Closed Lost', assignedExecutive: 'Karthik Rajan', notes: 'Budget constraints. Will reconnect in Q4 2024.', priorityScore: 42, createdDate: '2024-01-20T11:00:00', updatedDate: '2024-02-28T10:00:00' },
  { id: 11, institutionName: 'Symbiosis Institute of Technology', location: 'Pune, Maharashtra, India', institutionType: 'Engineering College', studentStrength: 3800, website: 'https://sitpune.edu.in', contactPerson: 'Dr. Rajhans Misra', designation: 'Director', email: 'rajhans.m@sitpune.edu.in', phoneNumber: '+91-9823001100', programInterest: 'Industry Workshops', leadSource: 'LinkedIn', leadStatus: 'Meeting Scheduled', assignedExecutive: 'Rahul Sharma', notes: 'Demo meeting scheduled for next week. Interested in semester-long industry workshop series.', priorityScore: 80, createdDate: '2024-03-05T10:00:00', updatedDate: '2024-03-20T09:00:00' },
  { id: 12, institutionName: 'NMIMS Mumbai', location: 'Mumbai, Maharashtra, India', institutionType: 'Management Institute', studentStrength: 6000, website: 'https://nmims.edu', contactPerson: 'Dr. Sangeeta Bhatia', designation: 'Associate Dean', email: 'sangeeta.b@nmims.edu', phoneNumber: '+91-9820112233', programInterest: 'Custom Programs', leadSource: 'Conference', leadStatus: 'New Lead', assignedExecutive: 'Priya Patel', notes: 'Met at EdTech Summit. Management institute, looking for custom leadership + tech programs.', priorityScore: 61, createdDate: '2024-03-18T10:00:00', updatedDate: '2024-03-18T10:00:00' },
];

const mockMeetings = [
  { id: 1, title: 'AI Training Program Discussion', institutionName: 'IIT Bombay', date: '2024-03-25', time: '10:00', mode: 'Online', link: 'https://meet.google.com/abc-defg-hij', attendees: 'Dr. Suresh Kumar, Rahul Sharma, VP Sales', notes: 'Demo AI curriculum, discuss pricing for 500 students', outcome: '', status: 'Upcoming' },
  { id: 2, title: 'Full Stack Bootcamp Proposal Review', institutionName: 'VIT Vellore', date: '2024-03-22', time: '14:30', mode: 'Online', link: 'https://zoom.us/j/123456789', attendees: 'Prof. Ananya Krishnan, Priya Patel', notes: 'Review submitted proposal, negotiate batch size', outcome: 'Positive response, requesting discount for 600+ students', status: 'Completed' },
  { id: 3, title: 'Campus Visit - Placement Training', institutionName: 'Delhi Technological University', date: '2024-03-28', time: '11:00', mode: 'Offline', link: '', attendees: 'Dr. Rajesh Gupta, Arjun Singh, Training Head', notes: 'Campus demo, meet key stakeholders', outcome: '', status: 'Upcoming' },
  { id: 4, title: 'AWS Cloud Program Introduction', institutionName: 'SRM Institute', date: '2024-03-15', time: '16:00', mode: 'Phone Call', link: '', attendees: 'Dr. Kavitha Menon, Meera Nair', notes: 'Initial call to understand requirements', outcome: 'Interested in 3-month AWS program, wants formal proposal', status: 'Completed' },
  { id: 5, title: 'Hackathon Partnership Discussion', institutionName: 'Manipal Institute of Technology', date: '2024-03-30', time: '15:00', mode: 'Online', link: 'https://teams.microsoft.com/meet/abc', attendees: 'Dr. Arun Shetty, Priya Patel', notes: 'Discuss annual hackathon format, sponsorship model', outcome: '', status: 'Upcoming' },
];

const mockProposals = [
  { id: 1, proposalNumber: 'PROP-2024-001', institution: 'VIT Vellore', program: 'Full Stack Development Bootcamp', pricing: 850000, proposalDate: '2024-03-10', expiryDate: '2024-04-10', status: 'Under Review', notes: 'Batch of 500 students, 4 months intensive' },
  { id: 2, proposalNumber: 'PROP-2024-002', institution: 'BITS Pilani', program: 'Faculty Development Program - AI/ML', pricing: 320000, proposalDate: '2024-03-15', expiryDate: '2024-04-15', status: 'Sent', notes: '20 faculty members, 2 weeks residential program' },
  { id: 3, proposalNumber: 'PROP-2024-003', institution: 'K.J. Somaiya College', program: 'Industry Internship Program', pricing: 480000, proposalDate: '2024-03-12', expiryDate: '2024-04-12', status: 'Under Review', notes: '100 students, 6 months structured internship' },
  { id: 4, proposalNumber: 'PROP-2024-004', institution: 'PICT Pune', program: 'Data Science Program', pricing: 380000, proposalDate: '2024-02-20', expiryDate: '2024-03-20', status: 'Accepted', notes: 'Contract signed! 200 students, 3 months' },
  { id: 5, proposalNumber: 'PROP-2024-005', institution: 'Thiagarajar College', program: 'Java Development Course', pricing: 220000, proposalDate: '2024-02-10', expiryDate: '2024-03-10', status: 'Rejected', notes: 'Budget constraints cited by institution' },
];

const mockFollowUps = [
  { id: 1, leadId: 1, institutionName: 'IIT Bombay', type: 'Call', dueDate: '2024-03-25', dueTime: '10:00', assignedTo: 'Rahul Sharma', notes: 'Call to confirm negotiation terms and final pricing', status: 'Pending', priority: 'High' },
  { id: 2, leadId: 2, institutionName: 'VIT Vellore', type: 'Email', dueDate: '2024-03-23', dueTime: '09:00', assignedTo: 'Priya Patel', notes: 'Send revised proposal with 10% discount', status: 'Pending', priority: 'High' },
  { id: 3, leadId: 3, institutionName: 'Delhi Technological University', type: 'Meeting', dueDate: '2024-03-28', dueTime: '11:00', assignedTo: 'Arjun Singh', notes: 'Campus visit — prepare demo kit', status: 'Pending', priority: 'Medium' },
  { id: 4, leadId: 4, institutionName: 'SRM Institute', type: 'Email', dueDate: '2024-03-20', dueTime: '14:00', assignedTo: 'Meera Nair', notes: 'Send AWS Cloud program brochure and pricing', status: 'Completed', priority: 'Medium' },
  { id: 5, leadId: 6, institutionName: 'Amity University', type: 'LinkedIn', dueDate: '2024-03-22', dueTime: '11:00', assignedTo: 'Karthik Rajan', notes: 'Send connection request + InMail about Cyber Security program', status: 'Pending', priority: 'Low' },
  { id: 6, leadId: 7, institutionName: 'Manipal Institute', type: 'Call', dueDate: '2024-03-19', dueTime: '15:00', assignedTo: 'Priya Patel', notes: 'Confirm hackathon format and dates', status: 'Missed', priority: 'High' },
  { id: 7, leadId: 8, institutionName: 'BITS Pilani', type: 'Email', dueDate: '2024-03-21', dueTime: '10:00', assignedTo: 'Arjun Singh', notes: 'Follow up on proposal feedback', status: 'Completed', priority: 'High' },
  { id: 8, leadId: 9, institutionName: 'K.J. Somaiya', type: 'Call', dueDate: '2024-03-26', dueTime: '16:00', assignedTo: 'Meera Nair', notes: 'Negotiate final terms for internship program', status: 'Pending', priority: 'Medium' },
  { id: 9, leadId: 11, institutionName: 'Symbiosis Institute', type: 'Meeting', dueDate: '2024-03-29', dueTime: '14:00', assignedTo: 'Rahul Sharma', notes: 'Demo meeting - prepare industry workshop showcase', status: 'Rescheduled', priority: 'High' },
  { id: 10, leadId: 12, institutionName: 'NMIMS Mumbai', type: 'Email', dueDate: '2024-03-24', dueTime: '10:00', assignedTo: 'Priya Patel', notes: 'Send introductory email with company profile', status: 'Pending', priority: 'Low' },
];

const mockNotifications = [
  { id: 1, type: 'lead_assigned', title: 'New Lead Assigned', message: 'Amity University Noida has been assigned to you', time: '2024-03-20T10:30:00', read: false, priority: 'medium', icon: 'UserPlus' },
  { id: 2, type: 'followup_due', title: 'Follow-Up Due Today', message: 'Call scheduled with IIT Bombay — Rahul Sharma', time: '2024-03-20T09:00:00', read: false, priority: 'high', icon: 'Bell' },
  { id: 3, type: 'meeting', title: 'Meeting Scheduled', message: 'Campus visit at DTU confirmed for March 28', time: '2024-03-20T08:00:00', read: false, priority: 'medium', icon: 'Calendar' },
  { id: 4, type: 'proposal', title: 'Proposal Accepted!', message: 'PICT Pune accepted the Data Science proposal. Deal closed!', time: '2024-03-19T15:00:00', read: true, priority: 'high', icon: 'CheckCircle' },
  { id: 5, type: 'followup_overdue', title: 'Overdue Follow-Up', message: 'Manipal Institute call was missed on March 19', time: '2024-03-20T08:30:00', read: false, priority: 'high', icon: 'AlertTriangle' },
  { id: 6, type: 'deal_closed', title: 'Deal Closed Won! 🎉', message: 'PICT Pune - Data Science Program signed. Revenue: ₹3,80,000', time: '2024-03-18T16:00:00', read: true, priority: 'high', icon: 'Trophy' },
  { id: 7, type: 'lead_status', title: 'Lead Status Updated', message: 'VIT Vellore moved to Proposal Sent stage', time: '2024-03-18T11:30:00', read: true, priority: 'low', icon: 'ArrowRight' },
];

/* ================================================================
   Zustand store
   ================================================================ */
export const useDataStore = create((set, get) => ({
  // --- Data ---
  leads: mockLeads,
  meetings: mockMeetings,
  proposals: mockProposals,
  followUps: mockFollowUps,
  notifications: mockNotifications,

  // --- Lead Actions ---
  addLead: (lead) => {
    const newLead = {
      ...lead,
      id: Date.now(),
      priorityScore: computePriorityScore(lead),
      createdDate: new Date().toISOString(),
      updatedDate: new Date().toISOString(),
    };
    set((state) => ({ leads: [newLead, ...state.leads] }));
    // Auto-create follow-up
    get().addFollowUp({
      leadId: newLead.id,
      institutionName: newLead.institutionName,
      type: 'Email',
      dueDate: getFutureDate(1),
      dueTime: '10:00',
      assignedTo: newLead.assignedExecutive,
      notes: `Initial outreach to ${newLead.institutionName}`,
      status: 'Pending',
      priority: getPriorityLabel(newLead.priorityScore),
    });
    // Auto-create notification
    get().addNotification({
      type: 'lead_assigned',
      title: 'New Lead Added',
      message: `${newLead.institutionName} added and assigned to ${newLead.assignedExecutive}`,
      priority: 'medium',
      icon: 'UserPlus',
    });
    return newLead;
  },

  updateLead: (id, updates) => {
    set((state) => ({
      leads: state.leads.map((l) =>
        l.id === id
          ? { ...l, ...updates, priorityScore: computePriorityScore({ ...l, ...updates }), updatedDate: new Date().toISOString() }
          : l
      ),
    }));
  },

  deleteLead: (id) => {
    set((state) => ({ leads: state.leads.filter((l) => l.id !== id) }));
  },

  moveLead: (id, newStatus) => {
    get().updateLead(id, { leadStatus: newStatus });
    get().addNotification({
      type: 'lead_status',
      title: 'Lead Status Updated',
      message: `Lead moved to "${newStatus}" stage`,
      priority: 'low',
      icon: 'ArrowRight',
    });
  },

  // --- Meeting Actions ---
  addMeeting: (meeting) => {
    const newMeeting = { ...meeting, id: Date.now(), status: 'Upcoming' };
    set((state) => ({ meetings: [newMeeting, ...state.meetings] }));
    get().addNotification({
      type: 'meeting',
      title: 'Meeting Scheduled',
      message: `${newMeeting.title} with ${newMeeting.institutionName}`,
      priority: 'medium',
      icon: 'Calendar',
    });
    return newMeeting;
  },

  updateMeeting: (id, updates) => {
    set((state) => ({
      meetings: state.meetings.map((m) => (m.id === id ? { ...m, ...updates } : m)),
    }));
  },

  deleteMeeting: (id) => {
    set((state) => ({ meetings: state.meetings.filter((m) => m.id !== id) }));
  },

  // --- Proposal Actions ---
  addProposal: (proposal) => {
    const newProp = {
      ...proposal,
      id: Date.now(),
      proposalNumber: `PROP-2024-${String(get().proposals.length + 1).padStart(3, '0')}`,
      status: 'Draft',
    };
    set((state) => ({ proposals: [newProp, ...state.proposals] }));
    return newProp;
  },

  updateProposal: (id, updates) => {
    set((state) => ({
      proposals: state.proposals.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    }));
  },

  deleteProposal: (id) => {
    set((state) => ({ proposals: state.proposals.filter((p) => p.id !== id) }));
  },

  // --- Follow-Up Actions ---
  addFollowUp: (followUp) => {
    const newFU = { ...followUp, id: Date.now() };
    set((state) => ({ followUps: [newFU, ...state.followUps] }));
    return newFU;
  },

  updateFollowUp: (id, updates) => {
    set((state) => ({
      followUps: state.followUps.map((f) => (f.id === id ? { ...f, ...updates } : f)),
    }));
  },

  deleteFollowUp: (id) => {
    set((state) => ({ followUps: state.followUps.filter((f) => f.id !== id) }));
  },

  // --- Notification Actions ---
  addNotification: (notification) => {
    const newNotif = {
      ...notification,
      id: Date.now(),
      time: new Date().toISOString(),
      read: false,
    };
    set((state) => ({ notifications: [newNotif, ...state.notifications] }));
  },

  markNotificationRead: (id) => {
    set((state) => ({
      notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  },

  markAllNotificationsRead: () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    }));
  },

  // --- Computed getters ---
  getLeadsByStatus: (status) => get().leads.filter((l) => l.leadStatus === status),
  getUnreadCount: () => get().notifications.filter((n) => !n.read).length,
  getDashboardStats: () => {
    const leads = get().leads;
    const meetings = get().meetings;
    const proposals = get().proposals;
    const closedWon = leads.filter((l) => l.leadStatus === 'Closed Won');
    const revenue = proposals.filter((p) => p.status === 'Accepted').reduce((sum, p) => sum + p.pricing, 0);
    return {
      totalInstitutions: leads.length,
      activeLeads: leads.filter((l) => !['Closed Won','Closed Lost'].includes(l.leadStatus)).length,
      highPriorityLeads: leads.filter((l) => l.priorityScore >= 80).length,
      meetingsScheduled: meetings.filter((m) => m.status === 'Upcoming').length,
      proposalsSent: proposals.filter((p) => ['Sent','Under Review'].includes(p.status)).length,
      closedDeals: closedWon.length,
      conversionRate: leads.length ? Math.round((closedWon.length / leads.length) * 100) : 0,
      revenueGenerated: revenue,
    };
  },
}));

/* ================================================================
   Helper functions
   ================================================================ */

/** Deterministic AI priority score (0-100) based on lead attributes */
function computePriorityScore(lead) {
  let score = 0;

  // Student Strength (0-30 points)
  const strength = parseInt(lead.studentStrength) || 0;
  if (strength >= 30000) score += 30;
  else if (strength >= 10000) score += 25;
  else if (strength >= 5000) score += 18;
  else if (strength >= 2000) score += 12;
  else score += 5;

  // Institution Type (0-20 points)
  const typeScores = { University: 20, 'Engineering College': 18, 'Management Institute': 16, 'Medical College': 15, Polytechnic: 10, 'Training Institute': 8, Other: 5 };
  score += typeScores[lead.institutionType] || 8;

  // Lead Source quality (0-15 points)
  const sourceScores = { Referral: 15, Conference: 13, Event: 12, LinkedIn: 11, 'Email Campaign': 9, 'Website Inquiry': 8, 'Social Media': 7, 'Cold Calling': 5 };
  score += sourceScores[lead.leadSource] || 5;

  // Program Interest value (0-15 points)
  const programScores = { 'AI & Machine Learning Training': 15, 'Data Science': 14, 'Full Stack Development': 13, 'Cloud Computing': 12, 'Cyber Security': 12, 'Faculty Development Programs': 11, 'Placement Preparation': 10, 'Java Development': 9, Internships: 9, Hackathons: 8, 'Industry Workshops': 8, 'Custom Programs': 10 };
  score += programScores[lead.programInterest] || 8;

  // Lead Status engagement (0-20 points)
  const statusScores = { 'New Lead': 5, Contacted: 8, 'Meeting Scheduled': 12, 'Proposal Sent': 16, Negotiation: 19, 'Closed Won': 20, 'Closed Lost': 2 };
  score += statusScores[lead.leadStatus] || 5;

  return Math.min(100, Math.max(0, score));
}

function getFutureDate(daysAhead) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().split('T')[0];
}

function getPriorityLabel(score) {
  if (score >= 75) return 'High';
  if (score >= 50) return 'Medium';
  return 'Low';
}

// Export constants for use in forms
export { LEAD_STATUSES, INSTITUTION_TYPES, PROGRAM_INTERESTS, LEAD_SOURCES, EXECUTIVES, computePriorityScore };
