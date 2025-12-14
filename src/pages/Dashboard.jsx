import React, { useState, useMemo } from 'react';
import { useGradeStore } from '../store/useGradeStore';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Plus, BookOpen, Users, ChevronRight, TrendingUp, AlertCircle, BarChart3, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils'; // Assuming cn utility exists

export default function Dashboard() {
    const { classes, students, grades, addClass, assessments } = useGradeStore();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newClass, setNewClass] = useState({ name: '', subject: '', section: '' });

    const handleAddClass = (e) => {
        e.preventDefault();
        if (newClass.name && newClass.subject) {
            addClass(newClass);
            setNewClass({ name: '', subject: '', section: '' });
            setIsModalOpen(false);
        }
    };

    // --- Analytics Logic ---
    const stats = useMemo(() => {
        const totalClasses = classes.length;
        const totalStudents = students.length;

        // Calculate Global Average
        let totalPointsEarned = 0;
        let totalPointsPossible = 0;

        let studentAveragesSum = 0;
        let studentsWithGrades = 0;
        let atRiskCount = 0;
        const atRiskStudents = [];

        // Iterate by class to group assessments correctly
        classes.forEach(cls => {
            const clsStudents = students.filter(s => s.classId === cls.id);
            const clsAssessments = assessments.filter(a => a.classId === cls.id);

            clsStudents.forEach(student => {
                let earned = 0;
                let possible = 0;
                let hasGrades = false;

                clsAssessments.forEach(ass => {
                    const gradePoints = grades[`${student.id}:${ass.id}`];
                    if (gradePoints !== undefined) {
                        earned += gradePoints;
                        possible += ass.totalPoints || ass.maxPoints || 100; // Fallback handles variants
                        hasGrades = true;
                    }
                });

                if (hasGrades && possible > 0) {
                    const avg = (earned / possible) * 100;
                    studentAveragesSum += avg;
                    studentsWithGrades++;

                    if (avg < 70) {
                        atRiskCount++;
                        atRiskStudents.push({
                            id: student.id,
                            name: student.name,
                            classId: cls.id,
                            className: cls.name,
                            average: avg
                        });
                    }
                }
            });
        });

        const globalAverage = studentsWithGrades > 0 ? (studentAveragesSum / studentsWithGrades).toFixed(1) : '-';

        return {
            totalClasses,
            totalStudents,
            globalAverage,
            atRiskCount,
            atRiskStudents
        };
    }, [classes, students, grades, assessments]);


    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Dashboard</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">Welcome back. Here's what's happening today.</p>
                </div>
                <div className="flex gap-3">
                    <Button onClick={() => setIsModalOpen(true)}>
                        <Plus className="mr-2 h-4 w-4" /> New Class
                    </Button>
                </div>
            </div>

            {/* Quick Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard
                    label="Total Students"
                    value={stats.totalStudents}
                    icon={Users}
                    color="text-blue-600" bg="bg-blue-50 dark:bg-blue-900/20"
                />
                <StatCard
                    label="Active Classes"
                    value={stats.totalClasses}
                    icon={BookOpen}
                    color="text-indigo-600" bg="bg-indigo-50 dark:bg-indigo-900/20"
                />
                <StatCard
                    label="School Average"
                    value={stats.globalAverage !== '-' ? `${stats.globalAverage}%` : '-'}
                    icon={TrendingUp}
                    color="text-emerald-600" bg="bg-emerald-50 dark:bg-emerald-900/20"
                />
                <StatCard
                    label="Students At Risk"
                    value={stats.atRiskCount}
                    icon={AlertCircle}
                    color="text-rose-600" bg="bg-rose-50 dark:bg-rose-900/20"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main: Class List */}
                <div className="lg:col-span-2 space-y-6">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-slate-500" /> Your Classes
                    </h2>

                    {classes.length === 0 ? (
                        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
                            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Plus className="w-8 h-8" />
                            </div>
                            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-200">No classes yet</h3>
                            <Button variant="outline" onClick={() => setIsModalOpen(true)} className="mt-4">Create your first class</Button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {classes.map((cls) => (
                                <Link key={cls.id} to={`/class/${cls.id}`} className="group block">
                                    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md transition-all hover:border-indigo-300 dark:hover:border-indigo-700 relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/10 dark:to-purple-900/10 rounded-bl-3xl -mr-4 -mt-4 transition-transform group-hover:scale-110" />

                                        <div className="flex justify-between items-start mb-3 relative z-10">
                                            <div className="p-2.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg">
                                                <BookOpen className="w-5 h-5" />
                                            </div>
                                            {cls.section && (
                                                <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-full">
                                                    {cls.section}
                                                </span>
                                            )}
                                        </div>

                                        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-0.5 truncate pr-2">{cls.name}</h3>
                                        <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{cls.subject}</p>

                                        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-sm">
                                            <span className="text-slate-500 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                                Open Gradebook
                                            </span>
                                            <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                {/* Sidebar: Insights */}
                <div className="space-y-6">
                    {/* At Risk List */}
                    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
                        <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 mb-4">
                            <AlertCircle className="w-5 h-5 text-rose-500" />
                            Needs Attention
                        </h3>

                        {stats.atRiskStudents.length === 0 ? (
                            <div className="text-center py-8 text-slate-400 dark:text-slate-500 text-sm">
                                <p>All students are performing well!</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {stats.atRiskStudents.slice(0, 5).map(s => (
                                    <Link key={s.id} to={`/class/${s.classId}/student/${s.id}`} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group">
                                        <div>
                                            <div className="font-medium text-slate-900 dark:text-slate-200 text-sm">{s.name}</div>
                                            <div className="text-xs text-slate-500 dark:text-slate-400">{s.className}</div>
                                        </div>
                                        <div className="font-bold text-rose-600 dark:text-rose-400 text-sm">
                                            {s.avg.toFixed(1)}%
                                        </div>
                                    </Link>
                                ))}
                                {stats.atRiskStudents.length > 5 && (
                                    <div className="text-center pt-2 text-xs text-slate-400">
                                        + {stats.atRiskStudents.length - 5} more students
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Create New Class"
            >
                <form onSubmit={handleAddClass} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Class Name</label>
                        <Input
                            placeholder="e.g. Advanced Calculus"
                            value={newClass.name}
                            onChange={(e) => setNewClass({ ...newClass, name: e.target.value })}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Subject</label>
                        <Input
                            placeholder="e.g. Mathematics"
                            value={newClass.subject}
                            onChange={(e) => setNewClass({ ...newClass, subject: e.target.value })}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Section/Period (Optional)</label>
                        <Input
                            placeholder="e.g. Period 2"
                            value={newClass.section}
                            onChange={(e) => setNewClass({ ...newClass, section: e.target.value })}
                        />
                    </div>
                    <div className="flex justify-end gap-2 pt-4">
                        <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                        <Button type="submit">Create Class</Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}

function StatCard({ label, value, icon: Icon, color, bg }) {
    return (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm flex items-center justify-between">
            <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">{label}</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">{value}</p>
            </div>
            <div className={cn("p-3 rounded-xl", color, bg)}>
                <Icon className="w-6 h-6" />
            </div>
        </div>
    );
}

