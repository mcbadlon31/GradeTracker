import React, { useState } from 'react';
import { useGradeStore } from '../../store/useGradeStore';
import { Button } from '../../components/ui/Button';
import { Calendar, ChevronLeft, ChevronRight, Check, X, Clock, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function AttendanceTab({ classId }) {
    const { students, attendance = [], markAttendance } = useGradeStore();
    const classStudents = students.filter(s => s.classId === classId);

    // Basic date handling
    const [currentDate, setCurrentDate] = useState(new Date());

    const formatDate = (date) => {
        return date.toISOString().split('T')[0];
    };

    const displayDate = (date) => {
        return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    };

    const changeDate = (days) => {
        const newDate = new Date(currentDate);
        newDate.setDate(newDate.getDate() + days);
        setCurrentDate(newDate);
    };

    const dateKey = formatDate(currentDate);

    const getStatus = (studentId) => {
        const record = attendance.find(r => r.studentId === studentId && r.date === dateKey);
        return record ? record.status : 'present'; // Default to present visually, or 'undefined'
    };

    const handleStatusChange = (studentId, status) => {
        markAttendance(classId, studentId, dateKey, status);
    };

    const stats = classStudents.reduce((acc, student) => {
        const status = getStatus(student.id);
        acc[status] = (acc[status] || 0) + 1;
        return acc;
    }, { present: 0, absent: 0, tardy: 0, excused: 0 });

    return (
        <div className="flex flex-col h-full">
            <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                <div className="flex items-center gap-4">
                    <button onClick={() => changeDate(-1)} className="p-1 hover:bg-slate-100 rounded-full text-slate-500">
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-indigo-600" />
                        <span className="font-semibold text-slate-800 w-48 text-center">{displayDate(currentDate)}</span>
                    </div>
                    <button onClick={() => changeDate(1)} className="p-1 hover:bg-slate-100 rounded-full text-slate-500">
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex gap-4 text-sm">
                    <div className="flex items-center gap-1.5 text-green-700">
                        <span className="w-2 h-2 rounded-full bg-green-500"></span> Present: {stats.present}
                    </div>
                    <div className="flex items-center gap-1.5 text-red-700">
                        <span className="w-2 h-2 rounded-full bg-red-500"></span> Absent: {stats.absent}
                    </div>
                    <div className="flex items-center gap-1.5 text-amber-700">
                        <span className="w-2 h-2 rounded-full bg-amber-500"></span> Tardy: {stats.tardy}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {classStudents.map(student => {
                    const status = getStatus(student.id);
                    return (
                        <div key={student.id} className={cn(
                            "bg-white p-4 rounded-lg border shadow-sm transition-all",
                            status === 'present' ? "border-slate-200" :
                                status === 'absent' ? "border-red-200 bg-red-50" :
                                    status === 'tardy' ? "border-amber-200 bg-amber-50" :
                                        "border-blue-200 bg-blue-50"
                        )}>
                            <div className="flex justify-between items-start mb-3">
                                <h3 className="font-semibold text-slate-900">{student.name}</h3>
                                <span className="text-xs text-slate-500">{student.studentId}</span>
                            </div>

                            <div className="flex gap-1">
                                <button
                                    onClick={() => handleStatusChange(student.id, 'present')}
                                    className={cn(
                                        "flex-1 py-1.5 rounded text-xs font-medium flex items-center justify-center gap-1 transition-colors",
                                        status === 'present' ? "bg-green-100 text-green-800" : "bg-slate-50 text-slate-400 hover:bg-slate-100"
                                    )}
                                    title="Present"
                                >
                                    <Check className="w-3.5 h-3.5" /> P
                                </button>
                                <button
                                    onClick={() => handleStatusChange(student.id, 'absent')}
                                    className={cn(
                                        "flex-1 py-1.5 rounded text-xs font-medium flex items-center justify-center gap-1 transition-colors",
                                        status === 'absent' ? "bg-red-100 text-red-800" : "bg-slate-50 text-slate-400 hover:bg-slate-100"
                                    )}
                                    title="Absent"
                                >
                                    <X className="w-3.5 h-3.5" /> A
                                </button>
                                <button
                                    onClick={() => handleStatusChange(student.id, 'tardy')}
                                    className={cn(
                                        "flex-1 py-1.5 rounded text-xs font-medium flex items-center justify-center gap-1 transition-colors",
                                        status === 'tardy' ? "bg-amber-100 text-amber-800" : "bg-slate-50 text-slate-400 hover:bg-slate-100"
                                    )}
                                    title="Tardy"
                                >
                                    <Clock className="w-3.5 h-3.5" /> T
                                </button>
                            </div>
                        </div>
                    )
                })}
                {classStudents.length === 0 && (
                    <div className="col-span-full text-center py-12 text-slate-500">
                        No students. Add students to roster to take attendance.
                    </div>
                )}
            </div>
        </div>
    );
}
