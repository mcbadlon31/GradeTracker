import React, { useState } from 'react';
import { useGradeStore } from '../../store/useGradeStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Plus, Trash2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Link } from 'react-router-dom';

export default function GradesTab({ classId }) {
    const { classes, students, assessments, grades, addAssessment, removeAssessment, updateGrade } = useGradeStore();
    const currentClass = classes.find((c) => c.id === classId);
    const categories = currentClass?.gradingCategories || [];

    const classStudents = students.filter(s => s.classId === classId);
    const classAssessments = assessments.filter(a => a.classId === classId);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newAssessment, setNewAssessment] = useState({ name: '', totalPoints: 100, categoryId: '' });

    const handleAddAssessment = (e) => {
        e.preventDefault();
        if (newAssessment.name) {
            addAssessment({
                classId,
                name: newAssessment.name,
                totalPoints: parseFloat(newAssessment.totalPoints),
                categoryId: newAssessment.categoryId
            });
            setNewAssessment({ name: '', totalPoints: 100, categoryId: '' });
            setIsModalOpen(false);
        }
    };

    const getGrade = (studentId, assessmentId) => {
        const grade = grades.find(g => g.studentId === studentId && g.assessmentId === assessmentId);
        return grade ? grade.points : '';
    };

    const handleGradeChange = (studentId, assessmentId, val) => {
        updateGrade(studentId, assessmentId, val);
    };

    const calculateAverage = (studentId) => {
        // If no categories or 0 total weight, fallback to straight points
        const totalDefinedWeight = categories.reduce((acc, cat) => acc + cat.weight, 0);

        if (categories.length === 0 || totalDefinedWeight === 0) {
            let earned = 0;
            let possible = 0;

            classAssessments.forEach(ass => {
                const grade = grades.find(g => g.studentId === studentId && g.assessmentId === ass.id);
                if (grade && grade.points !== undefined && grade.points !== null) {
                    earned += grade.points;
                    possible += ass.totalPoints;
                }
            });

            if (possible === 0) return 0;
            return (earned / possible) * 100;
        }

        // Weighted Calculation
        let finalGrade = 0;
        let usedWeight = 0;

        categories.forEach(cat => {
            const catAssessments = classAssessments.filter(a => a.categoryId === cat.id);
            if (catAssessments.length === 0) return; // Skip empty categories

            let catEarned = 0;
            let catPossible = 0;

            catAssessments.forEach(ass => {
                const grade = grades.find(g => g.studentId === studentId && g.assessmentId === ass.id);
                if (grade && grade && grade.points !== undefined && grade.points !== null) {
                    catEarned += grade.points;
                    catPossible += ass.totalPoints;
                }
            });

            if (catPossible > 0) {
                const catAverage = catEarned / catPossible;
                finalGrade += catAverage * cat.weight; // e.g. 0.9 * 20 = 18
                usedWeight += cat.weight;
            }
        });

        // Normalize if weights don't add up to 100 or some categories are empty
        if (usedWeight === 0) return 0;
        return (finalGrade / usedWeight) * 100;
    };

    const getLetter = (percentage) => {
        if (percentage === undefined || percentage === null) return '-';
        // Default US Scale if not defined
        const scale = currentClass?.gradingScale || [
            { label: 'A', min: 90 },
            { label: 'B', min: 80 },
            { label: 'C', min: 70 },
            { label: 'D', min: 60 },
            { label: 'F', min: 0 },
        ];
        // Sort desc
        const sorted = [...scale].sort((a, b) => b.min - a.min);
        for (let s of sorted) {
            if (percentage >= s.min) return s.label;
        }
        return 'F';
    };

    const downloadCSV = () => {
        const headers = ['Student Name', 'ID', 'Average', ...classAssessments.map(a => a.name)];

        const rows = classStudents.map(student => {
            const avg = calculateAverage(student.id).toFixed(2);
            const studentGrades = classAssessments.map(ass => getGrade(student.id, ass.id) || '');
            return [student.name, student.studentId || '', `${avg}%`, ...studentGrades];
        });

        const csvContent = [
            headers.join(','),
            ...rows.map(r => r.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `${currentClass.name}_Grades.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    const [activeHoverId, setActiveHoverId] = useState(null);

    return (
        <div className="flex flex-col h-[calc(100vh-250px)]">
            <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-4">
                    <h3 className="text-lg font-semibold text-slate-800">Grades</h3>
                    <div className="text-sm text-slate-500">
                        {classAssessments.length} Assessments • {classStudents.length} Students
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={downloadCSV}>
                        Export CSV
                    </Button>
                    <Button size="sm" onClick={() => setIsModalOpen(true)}>
                        <Plus className="w-4 h-4 mr-2" /> Add Assignment
                    </Button>
                </div>
            </div>

            <div className="flex-1 border border-slate-200 rounded-lg shadow-sm bg-white overflow-auto">
                <table className="w-full text-left text-sm border-collapse">
                    <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm">
                        <tr>
                            <th className="px-4 py-3 font-medium text-slate-500 border-b border-r border-slate-200 bg-slate-50 min-w-[200px] sticky left-0 z-20">Student Name</th>
                            <th className="px-4 py-3 font-medium text-slate-500 border-b border-r border-slate-200 bg-slate-50 w-24 text-center">Average</th>
                            {classAssessments.map(ass => {
                                const cat = categories.find(c => c.id === ass.categoryId);
                                return (
                                    <th
                                        key={ass.id}
                                        className="px-2 py-3 font-medium text-slate-500 border-b border-r border-slate-200 min-w-[100px] text-center relative group"
                                        onMouseEnter={() => setActiveHoverId(ass.id)}
                                        onMouseLeave={() => setActiveHoverId(null)}
                                    >
                                        <div className="flex flex-col items-center">
                                            <span className="truncate max-w-[120px] font-semibold text-slate-700" title={ass.name}>{ass.name}</span>
                                            <div className="flex gap-1 text-xs text-slate-400 mt-0.5">
                                                <span>/{ass.totalPoints}</span>
                                                {cat && <span className="text-indigo-400 font-medium">({cat.name})</span>}
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => removeAssessment(ass.id)}
                                            className={cn("absolute top-1 right-1 text-slate-300 hover:text-red-500 transition-opacity", activeHoverId === ass.id ? "opacity-100" : "opacity-0")}
                                        >
                                            <Trash2 className="w-3 h-3" />
                                        </button>
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {classStudents.map(student => {
                            const avg = calculateAverage(student.id);
                            return (
                                <tr key={student.id} className="hover:bg-indigo-50/30 transition-colors">
                                    <td className="px-4 py-2 font-medium text-slate-900 border-r border-slate-200 sticky left-0 bg-white hover:bg-slate-50 z-10 group-hover:bg-indigo-50/30">
                                        <Link to={`/class/${classId}/student/${student.id}`} className="hover:text-indigo-600 hover:underline">
                                            {student.name}
                                        </Link>
                                    </td>
                                    <td className={cn("px-4 py-2 font-bold text-center border-r border-slate-200 text-slate-700", {
                                        "text-green-600": avg >= 90,
                                        "text-indigo-600": avg >= 80 && avg < 90,
                                        "text-amber-600": avg >= 70 && avg < 80,
                                        "text-red-600": avg < 70
                                    })}>
                                        {avg.toFixed(1)}%
                                        <span className="ml-2 text-xs px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                                            {getLetter(avg)}
                                        </span>
                                    </td>
                                    {classAssessments.map(ass => (
                                        <td key={ass.id} className="px-0 py-0 border-r border-slate-200 text-center">
                                            <input
                                                type="number"
                                                min="0"
                                                max={ass.totalPoints}
                                                className="w-full h-full min-h-[40px] px-2 text-center text-slate-700 focus:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500 bg-transparent transition-all"
                                                placeholder="-"
                                                value={getGrade(student.id, ass.id)}
                                                onChange={(e) => handleGradeChange(student.id, ass.id, e.target.value)}
                                                onFocus={(e) => e.target.select()}
                                            />
                                        </td>
                                    ))}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                {classStudents.length === 0 && (
                    <div className="p-8 text-center text-slate-400">Add students to the Roster to start grading.</div>
                )}
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Create New Assignment"
            >
                <form onSubmit={handleAddAssessment} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Assignment Name</label>
                        <Input
                            value={newAssessment.name}
                            onChange={(e) => setNewAssessment({ ...newAssessment, name: e.target.value })}
                            placeholder="e.g. Midterm Exam"
                            required
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Total Points</label>
                            <Input
                                type="number"
                                value={newAssessment.totalPoints}
                                onChange={(e) => setNewAssessment({ ...newAssessment, totalPoints: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                            <select
                                className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                                value={newAssessment.categoryId}
                                onChange={(e) => setNewAssessment({ ...newAssessment, categoryId: e.target.value })}
                            >
                                <option value="">Uncategorized</option>
                                {categories.map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.name} ({cat.weight}%)</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-4">
                        <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                        <Button type="submit">Create Assignment</Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
