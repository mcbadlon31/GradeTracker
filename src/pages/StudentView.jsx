import React, { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useGradeStore } from '../store/useGradeStore';
import { Button } from '../components/ui/Button';
import { ArrowLeft } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

export default function StudentView() {
    const { classId, studentId } = useParams();
    const { classes, students, assessments, grades, theme } = useGradeStore();

    const currentClass = classes.find(c => c.id === classId);
    const student = students.find(s => s.id === studentId);
    const classAssessments = assessments.filter(a => a.classId === classId);
    const categories = currentClass?.gradingCategories || [];

    // Chart Colors based on Theme
    const isDark = theme === 'dark';
    const chartColors = {
        stroke: isDark ? '#94a3b8' : '#94a3b8',
        grid: isDark ? '#334155' : '#e2e8f0',
        line: isDark ? '#818cf8' : '#4f46e5',
        tooltipBg: isDark ? '#1e293b' : '#ffffff',
        tooltipBorder: isDark ? '#334155' : '#e2e8f0',
        text: isDark ? '#cbd5e1' : '#64748b'
    };

    const studentGrades = useMemo(() => {
        return classAssessments.map(ass => {
            const gradePoints = grades[`${studentId}:${ass.id}`];
            return {
                ...ass,
                grade: gradePoints ?? null,
                percentage: gradePoints !== undefined ? (gradePoints / ass.totalPoints) * 100 : null
            };
        }).filter(g => g.percentage !== null);
    }, [classAssessments, grades, studentId]);

    const categoryPerformance = useMemo(() => {
        if (categories.length === 0) return [];

        return categories.map(cat => {
            const catAssessments = classAssessments.filter(a => a.categoryId === cat.id);
            if (catAssessments.length === 0) return { name: cat.name, percentage: 0 };

            let earned = 0;
            let possible = 0;
            catAssessments.forEach(ass => {
                const gradePoints = grades[`${studentId}:${ass.id}`];
                if (gradePoints !== undefined) {
                    earned += gradePoints;
                    possible += ass.totalPoints;
                }
            });

            return {
                name: cat.name,
                percentage: possible > 0 ? (earned / possible) * 100 : 0,
                weight: cat.weight
            };
        });
    }, [categories, classAssessments, grades, studentId]);

    if (!currentClass || !student) return <div className="p-8 dark:text-white">Student not found</div>;

    return (
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 p-8 overflow-auto transition-colors duration-300">
            <div className="mb-6 flex justify-between items-start">
                <div>
                    <Link to={`/class/${classId}`} className="inline-flex items-center text-sm text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 mb-4 transition-colors">
                        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Class
                    </Link>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{student.name}</h1>
                    <p className="text-slate-500 dark:text-slate-400">Student ID: {student.studentId || 'N/A'}</p>
                </div>
                <Button variant="outline" onClick={() => window.print()} className="gap-2 print:hidden">
                    <Printer className="w-4 h-4" /> Print Report
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {/* Performance Over Time */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-300">
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-4">Performance History</h3>
                    <div className="h-64">
                        {studentGrades.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={studentGrades}>
                                    <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                                    <XAxis dataKey="name" stroke={chartColors.text} fontSize={12} tickMargin={10} />
                                    <YAxis stroke={chartColors.text} fontSize={12} domain={[0, 100]} />
                                    <Tooltip
                                        contentStyle={{ background: chartColors.tooltipBg, border: `1px solid ${chartColors.tooltipBorder}`, borderRadius: '8px', color: chartColors.text }}
                                        itemStyle={{ color: chartColors.line }}
                                    />
                                    <Line type="monotone" dataKey="percentage" stroke={chartColors.line} strokeWidth={2} dot={{ fill: chartColors.line, strokeWidth: 2 }} activeDot={{ r: 8 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-slate-400 text-sm">No grades recorded yet.</div>
                        )}
                    </div>
                </div>

                {/* Category Breakdown */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-300">
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-4">Category Breakdown</h3>
                    <div className="h-64">
                        {categoryPerformance.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={categoryPerformance} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={chartColors.grid} />
                                    <XAxis type="number" domain={[0, 100]} stroke={chartColors.text} fontSize={12} />
                                    <YAxis dataKey="name" type="category" width={100} stroke={chartColors.text} fontSize={12} />
                                    <Tooltip contentStyle={{ background: chartColors.tooltipBg, border: `1px solid ${chartColors.tooltipBorder}`, borderRadius: '8px', color: chartColors.text }} />
                                    <Bar dataKey="percentage" fill={chartColors.line} radius={[0, 4, 4, 0]} barSize={20} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-slate-400 text-sm">No categories defined.</div>
                        )}
                    </div>
                </div>
            </div>

            {/* Detailed Grades List */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-colors duration-300">
                <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
                    <h3 className="font-semibold text-slate-800 dark:text-slate-200">Assignment Details</h3>
                </div>
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                        <tr>
                            <th className="px-6 py-3 font-medium text-slate-500 dark:text-slate-400">Assignment</th>
                            <th className="px-6 py-3 font-medium text-slate-500 dark:text-slate-400">Category</th>
                            <th className="px-6 py-3 font-medium text-slate-500 dark:text-slate-400">Score</th>
                            <th className="px-6 py-3 font-medium text-slate-500 dark:text-slate-400">Percentage</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-900 dark:text-slate-300">
                        {studentGrades.map((grade, idx) => {
                            const cat = categories.find(c => c.id === grade.categoryId);
                            return (
                                <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                    <td className="px-6 py-3 font-medium">{grade.name}</td>
                                    <td className="px-6 py-3 text-slate-500 dark:text-slate-400">
                                        {cat ? <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-xs">{cat.name}</span> : '-'}
                                    </td>
                                    <td className="px-6 py-3 text-slate-700 dark:text-slate-300">{grade.grade ?? '-'} / {grade.totalPoints}</td>
                                    <td className={`px-6 py-3 font-bold ${grade.percentage >= 90 ? 'text-green-600 dark:text-green-400' : grade.percentage < 70 ? 'text-rose-600 dark:text-rose-400' : 'text-indigo-600 dark:text-indigo-400'}`}>
                                        {grade.percentage !== null ? `${grade.percentage.toFixed(1)}%` : '-'}
                                    </td>
                                </tr>
                            )
                        })}
                        {studentGrades.length === 0 && (
                            <tr><td colSpan="4" className="px-6 py-8 text-center text-slate-500 dark:text-slate-400">No grades recorded.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
