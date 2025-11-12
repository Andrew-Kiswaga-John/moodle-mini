export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'teacher';
}

export interface Course {
  id: string;
  title: string;
  description: string;
  teacherId: string;
  teacherName: string;
  students: number;
  startDate: string;
  imageColor: string;
}

export interface Assignment {
  id: string;
  courseId: string;
  title: string;
  description: string;
  dueDate: string;
  points: number;
  submissions?: Submission[];
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  fileName: string;
  submittedAt: string;
  grade?: number;
}

export interface Announcement {
  id: string;
  courseId: string;
  title: string;
  content: string;
  createdAt: string;
  authorName: string;
}

// LocalStorage keys
const STORAGE_KEYS = {
  USER: 'mini_moodle_user',
  COURSES: 'mini_moodle_courses',
  ASSIGNMENTS: 'mini_moodle_assignments',
  SUBMISSIONS: 'mini_moodle_submissions',
  ANNOUNCEMENTS: 'mini_moodle_announcements',
};

// User management
export const saveUser = (user: User): void => {
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
};

export const getUser = (): User | null => {
  const data = localStorage.getItem(STORAGE_KEYS.USER);
  return data ? JSON.parse(data) : null;
};

export const clearUser = (): void => {
  localStorage.removeItem(STORAGE_KEYS.USER);
};

// Initialize default data
export const initializeDefaultData = (): void => {
  if (!localStorage.getItem(STORAGE_KEYS.COURSES)) {
    const defaultCourses: Course[] = [
      {
        id: '1',
        title: 'Introduction to Computer Science',
        description: 'Learn the fundamentals of programming and computer science concepts.',
        teacherId: 'teacher1',
        teacherName: 'Dr. Sarah Johnson',
        students: 45,
        startDate: '2024-01-15',
        imageColor: 'from-blue-500 to-blue-600',
      },
      {
        id: '2',
        title: 'Web Development Fundamentals',
        description: 'Master HTML, CSS, and JavaScript to build modern web applications.',
        teacherId: 'teacher1',
        teacherName: 'Dr. Sarah Johnson',
        students: 38,
        startDate: '2024-01-20',
        imageColor: 'from-green-500 to-green-600',
      },
      {
        id: '3',
        title: 'Data Structures and Algorithms',
        description: 'Explore essential data structures and algorithmic problem-solving techniques.',
        teacherId: 'teacher2',
        teacherName: 'Prof. Michael Chen',
        students: 52,
        startDate: '2024-02-01',
        imageColor: 'from-orange-500 to-orange-600',
      },
    ];
    localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(defaultCourses));
  }

  if (!localStorage.getItem(STORAGE_KEYS.ASSIGNMENTS)) {
    const defaultAssignments: Assignment[] = [
      {
        id: '1',
        courseId: '1',
        title: 'Hello World Program',
        description: 'Create your first program that prints "Hello World" to the console.',
        dueDate: '2024-02-15',
        points: 10,
      },
      {
        id: '2',
        courseId: '1',
        title: 'Variables and Data Types',
        description: 'Complete exercises on variables, data types, and basic operations.',
        dueDate: '2024-02-22',
        points: 20,
      },
      {
        id: '3',
        courseId: '2',
        title: 'Personal Portfolio Website',
        description: 'Build a responsive personal portfolio using HTML and CSS.',
        dueDate: '2024-03-01',
        points: 50,
      },
      {
        id: '4',
        courseId: '3',
        title: 'Implement a Stack',
        description: 'Implement a stack data structure with push, pop, and peek operations.',
        dueDate: '2024-03-10',
        points: 30,
      },
    ];
    localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(defaultAssignments));
  }

  if (!localStorage.getItem(STORAGE_KEYS.ANNOUNCEMENTS)) {
    const defaultAnnouncements: Announcement[] = [
      {
        id: '1',
        courseId: '1',
        title: 'Welcome to the Course!',
        content: 'Welcome everyone! Looking forward to a great semester. Please review the syllabus.',
        createdAt: new Date().toISOString(),
        authorName: 'Dr. Sarah Johnson',
      },
      {
        id: '2',
        courseId: '2',
        title: 'Office Hours This Week',
        content: 'Office hours will be held on Wednesday from 2-4 PM in room 305.',
        createdAt: new Date().toISOString(),
        authorName: 'Dr. Sarah Johnson',
      },
    ];
    localStorage.setItem(STORAGE_KEYS.ANNOUNCEMENTS, JSON.stringify(defaultAnnouncements));
  }

  if (!localStorage.getItem(STORAGE_KEYS.SUBMISSIONS)) {
    localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify([]));
  }
};

// Courses
export const getCourses = (): Course[] => {
  const data = localStorage.getItem(STORAGE_KEYS.COURSES);
  return data ? JSON.parse(data) : [];
};

// Assignments
export const getAssignments = (courseId?: string): Assignment[] => {
  const data = localStorage.getItem(STORAGE_KEYS.ASSIGNMENTS);
  const assignments: Assignment[] = data ? JSON.parse(data) : [];
  return courseId ? assignments.filter(a => a.courseId === courseId) : assignments;
};

// Submissions
export const getSubmissions = (assignmentId?: string): Submission[] => {
  const data = localStorage.getItem(STORAGE_KEYS.SUBMISSIONS);
  const submissions: Submission[] = data ? JSON.parse(data) : [];
  return assignmentId ? submissions.filter(s => s.assignmentId === assignmentId) : submissions;
};

export const addSubmission = (submission: Submission): void => {
  const submissions = getSubmissions();
  submissions.push(submission);
  localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(submissions));
};

// Announcements
export const getAnnouncements = (courseId?: string): Announcement[] => {
  const data = localStorage.getItem(STORAGE_KEYS.ANNOUNCEMENTS);
  const announcements: Announcement[] = data ? JSON.parse(data) : [];
  return courseId ? announcements.filter(a => a.courseId === courseId) : announcements;
};
