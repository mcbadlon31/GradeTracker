import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';

export const useGradeStore = create(
    persist(
        (set, get) => ({
            classes: [],
            students: [],
            attendance: [], // Array of { id, classId, studentId, date: 'YYYY-MM-DD', status: 'present'|'absent'|'tardy'|'excused' }
            assessments: [],
            grades: {}, // Normalized: { "studentId:assessmentId": points }
            theme: 'light',

            // --- Class Actions ---
            addClass: (classData) => set((state) => ({
                classes: [...state.classes, {
                    ...classData,
                    id: uuidv4(),
                    gradingCategories: classData.gradingCategories || [],
                    gradingScale: classData.gradingScale || [
                        { label: 'A', min: 90 },
                        { label: 'B', min: 80 },
                        { label: 'C', min: 70 },
                        { label: 'D', min: 60 },
                        { label: 'F', min: 0 },
                    ]
                }]
            })),
            removeClass: (id) => set((state) => {
                const newGrades = { ...state.grades };
                // Cleanup grades for this class (O(N) operation but rare)
                // We have to iterate assessments to find which ones belong to this class
                const classAssessmentIds = new Set(state.assessments.filter(a => a.classId === id).map(a => a.id));

                Object.keys(newGrades).forEach(key => {
                    const [_, assessmentId] = key.split(':');
                    if (classAssessmentIds.has(assessmentId)) {
                        delete newGrades[key];
                    }
                });

                return {
                    classes: state.classes.filter((c) => c.id !== id),
                    students: state.students.filter((s) => s.classId !== id),
                    assessments: state.assessments.filter((a) => a.classId !== id),
                    grades: newGrades,
                    attendance: state.attendance.filter(r => r.classId !== id),
                };
            }),
            updateClass: (id, data) => set((state) => ({
                classes: state.classes.map((c) => (c.id === id ? { ...c, ...data } : c))
            })),

            // --- Category Actions ---
            addClassCategory: (classId, category) => set((state) => ({
                classes: state.classes.map((c) => {
                    if (c.id !== classId) return c;
                    const newCategories = [...(c.gradingCategories || []), { ...category, id: uuidv4() }];
                    return { ...c, gradingCategories: newCategories };
                })
            })),
            updateClassCategory: (classId, categoryId, data) => set((state) => ({
                classes: state.classes.map((c) => {
                    if (c.id !== classId) return c;
                    return {
                        ...c,
                        gradingCategories: (c.gradingCategories || []).map(cat =>
                            cat.id === categoryId ? { ...cat, ...data } : cat
                        )
                    };
                })
            })),
            removeClassCategory: (classId, categoryId) => set((state) => ({
                classes: state.classes.map((c) => {
                    if (c.id !== classId) return c;
                    return {
                        ...c,
                        gradingCategories: (c.gradingCategories || []).filter(cat => cat.id !== categoryId)
                    };
                })
            })),

            // --- Student Actions ---
            addStudent: (studentData) => set((state) => ({
                students: [...state.students, { ...studentData, id: uuidv4(), x: 0, y: 0 }]
            })),
            removeStudent: (id) => set((state) => {
                const newGrades = { ...state.grades };
                Object.keys(newGrades).forEach(key => {
                    if (key.startsWith(`${id}:`)) {
                        delete newGrades[key];
                    }
                });
                return {
                    students: state.students.filter((s) => s.id !== id),
                    grades: newGrades,
                    attendance: state.attendance.filter((a) => a.studentId !== id)
                };
            }),
            updateStudent: (id, data) => set((state) => ({
                students: state.students.map((s) => (s.id === id ? { ...s, ...data } : s))
            })),
            updateStudentPosition: (id, x, y) => set((state) => ({
                students: state.students.map((s) => (s.id === id ? { ...s, x, y } : s))
            })),

            // --- Assessment Actions ---
            addAssessment: (assessmentData) => set((state) => ({
                assessments: [...state.assessments, { ...assessmentData, id: uuidv4() }]
            })),
            removeAssessment: (id) => set((state) => {
                const newGrades = { ...state.grades };
                Object.keys(newGrades).forEach(key => {
                    if (key.endsWith(`:${id}`)) {
                        delete newGrades[key];
                    }
                });
                return {
                    assessments: state.assessments.filter((a) => a.id !== id),
                    grades: newGrades
                };
            }),
            updateAssessment: (id, data) => set((state) => ({
                assessments: state.assessments.map((a) => (a.id === id ? { ...a, ...data } : a))
            })),

            // --- Grade Actions ---
            updateGrade: (studentId, assessmentId, points) => set((state) => {
                const key = `${studentId}:${assessmentId}`;
                const newGrades = { ...state.grades };

                if (points === '' || points === null || points === undefined) {
                    delete newGrades[key];
                } else {
                    newGrades[key] = parseFloat(points);
                }

                return { grades: newGrades };
            }),

            //Helper to get array for analytics (optional but helps compat)
            getGradesArray: () => {
                const state = get();
                return Object.entries(state.grades).map(([key, points]) => {
                    const [studentId, assessmentId] = key.split(':');
                    return { studentId, assessmentId, points };
                });
            },

            // --- Attendance Actions ---
            markAttendance: (classId, studentId, date, status) => set((state) => {
                const existingIndex = state.attendance.findIndex(
                    r => r.studentId === studentId && r.date === date
                );

                let newAttendance = [...state.attendance];
                if (existingIndex >= 0) {
                    newAttendance[existingIndex] = { ...newAttendance[existingIndex], status };
                } else {
                    newAttendance.push({ id: uuidv4(), classId, studentId, date, status });
                }
                return { attendance: newAttendance };
            }),

            // --- Data Safety ---
            importData: (jsonData) => set((state) => {
                // Validate schema roughly
                if (!jsonData.classes || !jsonData.students) {
                    throw new Error("Invalid backup file");
                }

                // Migrate Legacy Array Grades to Object if needed
                let importedGrades = jsonData.grades || {};
                if (Array.isArray(importedGrades)) {
                    const gradesObj = {};
                    importedGrades.forEach(g => {
                        gradesObj[`${g.studentId}:${g.assessmentId}`] = g.points;
                    });
                    importedGrades = gradesObj;
                }

                return {
                    classes: jsonData.classes,
                    students: jsonData.students,
                    assessments: jsonData.assessments || [],
                    grades: importedGrades,
                    attendance: jsonData.attendance || [],
                };
            }),
            toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
        }),
        {
            name: 'gradetrack-storage',
        }
    )
);
